"use client";

import {
	createContext,
	type KeyboardEvent as ReactKeyboardEvent,
	useEffect,
	useId,
	useRef,
	useState,
} from "react";
import { rovingIndex } from "../internal/focus/roving.js";
import { LiveRegion } from "../internal/live/region.js";
import {
	ModalContent,
	type ModalContentProps,
} from "../internal/overlay/modal.js";
import {
	type ButtonPartProps,
	type OverlayReason,
	OverlayTrigger,
} from "../internal/overlay/parts.js";
import {
	type Overlay,
	type OverlayOptions,
	useOverlay,
} from "../internal/overlay/state.js";
import { reveal } from "../internal/scroll/reveal.js";
import { score } from "../internal/search/score.js";
import {
	ariaShortcut,
	formatShortcut,
	matchesShortcut,
	useApple,
} from "../internal/shortcut/shortcut.js";
import { type ChangeHandler, useControlled } from "../internal/state/change.js";
import { useLatest } from "../internal/state/latest.js";
import { useScope } from "../internal/state/scope.js";
import { cx } from "../lib/props.js";

type CommandReason = OverlayReason | "item-press";

export interface Command {
	id: string;
	label: string;
	keywords?: string[];
	shortcut?: string;
	disabled?: boolean;
	closeOnSelect?: boolean;
	onSelect?: (event: Event) => void;
	items?: CommandItems;
	placeholder?: string;
}

export interface CommandGroup {
	type: "group";
	label: string;
	items: Command[];
}

export type CommandItems = (Command | CommandGroup)[];

export interface CommandPaletteProps extends OverlayOptions<CommandReason> {
	children?: React.ReactNode;
}
export type CommandPaletteTriggerProps = ButtonPartProps;

interface PanelProps {
	items: CommandItems;
	placeholder?: string;
	emptyMessage?: string;
	backLabel?: string;
	recentLabel?: string;
	getCountLabel?: (count: number) => string;
}

export type CommandPaletteContentProps = Omit<
	ModalContentProps,
	"children" | "keepMounted" | "initialFocus"
> &
	PanelProps & {
		recent?: string[];
		defaultRecent?: string[];
		onRecentChange?: ChangeHandler<string[], "item-press">;
		recentLimit?: number;
	};

const PaletteScope = createContext<Overlay<CommandReason> | null>(null);
const usePalette = () => useScope(PaletteScope, "CommandPalette");

export function useCommandShortcut(
	run: (event: KeyboardEvent) => void,
	shortcut = "mod+k",
) {
	const latest = useLatest(run);
	useEffect(() => {
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.defaultPrevented || !matchesShortcut(shortcut, event)) return;
			event.preventDefault();
			if (!event.repeat) latest.current(event);
		};
		document.addEventListener("keydown", onKeyDown);
		return () => document.removeEventListener("keydown", onKeyDown);
	}, [shortcut, latest]);
}

export function CommandPalette({ children, ...options }: CommandPaletteProps) {
	return <PaletteScope value={useOverlay(options)}>{children}</PaletteScope>;
}

export function CommandPaletteTrigger(props: CommandPaletteTriggerProps) {
	return <OverlayTrigger overlay={usePalette()} {...props} />;
}

export function CommandPaletteContent({
	items,
	placeholder,
	emptyMessage,
	backLabel,
	recentLabel,
	getCountLabel,
	recent: controlled,
	defaultRecent = [],
	onRecentChange,
	recentLimit = 5,
	className,
	"aria-label": label = "Command palette",
	...props
}: CommandPaletteContentProps) {
	const overlay = usePalette();
	const [recent, setRecent] = useControlled(
		controlled,
		defaultRecent,
		onRecentChange,
	);
	const choose = ({ id, onSelect, closeOnSelect }: Command, event: Event) => {
		onSelect?.(event);
		const others = recent.filter((other) => other !== id);
		setRecent([id, ...others].slice(0, recentLimit), "item-press", event);
		if (closeOnSelect !== false && !event.defaultPrevented)
			overlay.change(false, "item-press", event);
	};
	return (
		<ModalContent
			overlay={overlay}
			initialFocus="input"
			aria-label={label}
			className={cx("cv-dialog cv-command-palette", className)}
			{...props}
		>
			<Panel
				{...{
					items,
					placeholder,
					emptyMessage,
					backLabel,
					recentLabel,
					getCountLabel,
					label,
					recent,
					choose,
				}}
			/>
		</ModalContent>
	);
}

interface Entry extends Command {
	trail?: string;
}

interface Section {
	label?: string;
	items: Entry[];
}

const isGroup = (item: Command | CommandGroup): item is CommandGroup =>
	"type" in item;

const flatten = (items: CommandItems, trail?: string): Entry[] =>
	items.flatMap((item) =>
		isGroup(item)
			? flatten(item.items, trail)
			: item.items
				? flatten(item.items, item.label)
				: { ...item, trail },
	);

function sectionsOf(items: CommandItems) {
	const sections: Section[] = [];
	for (const item of items) {
		const last = sections.at(-1);
		if (isGroup(item)) sections.push(item);
		else if (last && last.label === undefined) last.items.push(item);
		else sections.push({ items: [item] });
	}
	return sections;
}

function search(sections: Section[], query: string) {
	return sections
		.map(({ label, items }) => {
			const found = items
				.map((item) => ({
					item,
					points: score(query, item.label, item.keywords),
				}))
				.filter(({ points }) => points > 0)
				.sort((first, second) => second.points - first.points);
			return {
				label,
				items: found.map(({ item }) => item),
				best: found[0]?.points ?? 0,
			};
		})
		.filter(({ best }) => best > 0)
		.sort((first, second) => second.best - first.best);
}

function withRecent(
	sections: Section[],
	items: CommandItems,
	recent: string[],
	label: string,
) {
	const known = flatten(items);
	const latest = recent.flatMap((id) => known.find((it) => it.id === id) ?? []);
	return [
		{ label, items: latest },
		...sections.map((section) => ({
			...section,
			items: section.items.filter(({ id }) => !recent.includes(id)),
		})),
	].filter(({ items }) => items.length > 0);
}

function Panel({
	items,
	placeholder = "Search commands",
	emptyMessage = "No matching commands",
	backLabel = "Back",
	recentLabel = "Recent",
	getCountLabel = (count) => (count === 1 ? "1 command" : `${count} commands`),
	label,
	recent,
	choose,
}: PanelProps & {
	label: string;
	recent: string[];
	choose(command: Command, event: Event): void;
}) {
	const [pages, setPages] = useState<Command[]>([]);
	const [query, setQuery] = useState("");
	const [wanted, setWanted] = useState<string>();
	const input = useRef<HTMLInputElement>(null);
	const list = useRef<HTMLDivElement>(null);
	const id = useId();
	const apple = useApple();

	const page = pages.at(-1);
	const all = sectionsOf(page?.items ?? items);
	const sections = query.trim()
		? search(all, query)
		: page
			? all
			: withRecent(all, items, recent, recentLabel);
	const options = sections.flatMap((section) => section.items);
	const enabled = options.filter(({ disabled }) => !disabled);
	const active = enabled.find((option) => option.id === wanted) ?? enabled[0];
	const placeOf = (option: Command | undefined) =>
		option && `${id}-${options.indexOf(option)}`;

	const turnTo = (next: Command[], active?: string) => {
		setPages(next);
		setQuery("");
		setWanted(active);
		input.current?.focus();
		if (list.current) list.current.scrollTop = 0;
	};
	const back = (event: React.SyntheticEvent) => {
		event.preventDefault();
		turnTo(pages.slice(0, -1), page?.id);
	};
	const press = (option: Command, event: Event) => {
		if (option.disabled) return;
		if (option.items) turnTo([...pages, option]);
		else choose(option, event);
	};
	const optionAt = (option: Command | undefined) =>
		document.getElementById(placeOf(option) ?? "");
	const onKeyDown = (event: ReactKeyboardEvent) => {
		const { key, nativeEvent } = event;
		if (nativeEvent.isComposing) return;
		if (key === "Enter") {
			event.preventDefault();
			if (!event.repeat) optionAt(active)?.click();
		} else if (page && (key === "Escape" || (key === "Backspace" && !query))) {
			back(event);
		} else if (key === "ArrowDown" || key === "ArrowUp") {
			const at = active ? enabled.indexOf(active) : -1;
			const next = rovingIndex(event, at, enabled.length);
			if (next === undefined) return;
			event.preventDefault();
			setWanted(enabled[next]?.id);
			const option = optionAt(enabled[next]);
			if (list.current && option) reveal(list.current, option);
			if (list.current && next === 0) list.current.scrollTop = 0;
		}
	};

	const renderOption = (option: Entry) => {
		const { shortcut, disabled, items, trail } = option;
		return (
			<div
				key={option.id}
				{...{
					id: placeOf(option),
					role: "option",
					className: "cv-menu-item",
					tabIndex: -1,
					"aria-selected": option === active,
					"aria-disabled": disabled || undefined,
					"aria-keyshortcuts": shortcut && ariaShortcut(shortcut, apple),
					"data-highlighted": option === active ? "" : undefined,
					onPointerMove: () => {
						if (!disabled && option !== active) setWanted(option.id);
					},
					onClick: (event: React.MouseEvent) =>
						press(option, event.nativeEvent),
				}}
			>
				<span className="cv-menu-item-text">{option.label}</span>
				{trail && <span className="cv-menu-shortcut">{trail}</span>}
				{shortcut && (
					<span className="cv-menu-shortcut" aria-hidden="true">
						{formatShortcut(shortcut, apple)}
					</span>
				)}
				{items && (
					<span className="cv-glyph cv-glyph--forward" aria-hidden="true" />
				)}
			</div>
		);
	};

	return (
		<>
			<div className="cv-command-palette-search">
				{page ? (
					<>
						<button
							type="button"
							aria-label={backLabel}
							className="cv-button cv-button--ghost cv-button--sm cv-button--icon"
							onClick={back}
							onKeyDown={(event) => {
								if (event.key === "Escape") back(event);
							}}
						>
							<span className="cv-glyph cv-glyph--back" aria-hidden="true" />
						</button>
						<span className="cv-command-palette-page">{page.label}</span>
					</>
				) : (
					<span className="cv-glyph cv-glyph--search" aria-hidden="true" />
				)}
				<input
					ref={input}
					type="text"
					role="combobox"
					className="cv-command-palette-input"
					placeholder={page ? page.placeholder : placeholder}
					aria-label={page?.placeholder ?? page?.label ?? placeholder}
					aria-autocomplete="list"
					aria-expanded={options.length > 0}
					aria-controls={options.length > 0 ? `${id}-list` : undefined}
					aria-activedescendant={placeOf(active)}
					autoComplete="off"
					autoCorrect="off"
					spellCheck={false}
					enterKeyHint="go"
					value={query}
					onChange={({ currentTarget }) => {
						setQuery(currentTarget.value);
						setWanted(undefined);
						if (list.current) list.current.scrollTop = 0;
					}}
					onKeyDown={onKeyDown}
				/>
			</div>
			{options.length > 0 ? (
				<div
					ref={list}
					id={`${id}-list`}
					role="listbox"
					tabIndex={-1}
					aria-label={page?.label ?? label}
					className="cv-command-palette-list"
					onMouseDown={(event) => event.preventDefault()}
				>
					{sections.map(({ label, items }, index) =>
						label === undefined ? (
							items.map(renderOption)
						) : (
							<div
								key={label}
								{...{
									role: "group",
									"aria-labelledby": `${id}-group-${index}`,
								}}
							>
								<div id={`${id}-group-${index}`} className="cv-menu-label">
									{label}
								</div>
								{items.map(renderOption)}
							</div>
						),
					)}
				</div>
			) : (
				<p className="cv-command-palette-empty">{emptyMessage}</p>
			)}
			<LiveRegion priority="polite">
				{page?.label}{" "}
				{options.length > 0 ? getCountLabel(options.length) : emptyMessage}
			</LiveRegion>
		</>
	);
}
