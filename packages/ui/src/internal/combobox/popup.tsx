import type { KeyboardEvent, MouseEvent, ReactNode, RefObject } from "react";
import type { DismissReason } from "../dismiss/layers.js";
import { Listbox, useListbox } from "../listbox/listbox.js";
import { type ItemLoader, useItems } from "../listbox/load.js";
import {
	filterItems,
	type ListFilter,
	type ListItems,
	type ListOption,
	matchesText,
	optionsIn,
} from "../listbox/options.js";
import { LiveRegion } from "../live/region.js";
import type { Overlay, OverlayOptions } from "../overlay/state.js";
import type { EventDetails } from "../state/change.js";

export type ComboboxReason =
	DismissReason | "trigger-press" | "input-change" | "item-press" | "focus-out";

export interface SearchProps {
	items: ListItems | ItemLoader;
	filter?: ListFilter;
	loading?: boolean;
	emptyText?: string;
	loadingText?: string;
	errorText?: string;
}

export type ComboboxOpenProps = Pick<
	OverlayOptions<ComboboxReason>,
	"open" | "defaultOpen" | "onOpenChange"
>;

export interface ComboboxFieldProps extends SearchProps, ComboboxOpenProps {
	onInputValueChange?: (
		text: string,
		details: EventDetails<"input-change">,
	) => void;
	getLabel?: (value: string) => string | undefined;
	toggleLabel?: string;
}

interface ComboboxOptions extends SearchProps {
	overlay: Overlay<ComboboxReason>;
	query: string;
	values: readonly string[];
	multiple?: boolean;
	locked?: boolean;
	startAtFirst: boolean;
	onPick(option: ListOption, event: Event): void;
}

export function useCombobox({
	overlay,
	items: source,
	filter = matchesText,
	loading = false,
	emptyText = "",
	loadingText = "Loading",
	errorText = "Could not load the options",
	query,
	values,
	multiple,
	locked,
	startAtFirst,
	onPick,
}: ComboboxOptions) {
	const { open, change: turn } = overlay;
	const { items, status } = useItems(source, query, open);
	const local = typeof source !== "function" || status === "loading";
	const shown =
		local && query ? filterItems(items, (item) => filter(item, query)) : items;
	const busy = loading || status === "loading";
	const empty = optionsIn(shown).length === 0;
	const idle = empty ? emptyText : "";
	const message =
		(busy && loadingText) || (status === "failed" && errorText) || idle;
	const visible = open && !(empty && !message);
	const list = useListbox({
		overlay: { ...overlay, open: visible },
		items: shown,
		values,
		multiple,
		startAtFirst: startAtFirst && query !== "",
		onPick,
	});

	const show = (reason: ComboboxReason, event: Event) => {
		if (!locked) turn(true, reason, event);
	};
	const onKeyDown = (event: KeyboardEvent) => {
		const { key, altKey, nativeEvent } = event;
		if (nativeEvent.isComposing) return;
		if (key === "Enter" && visible && list.option) {
			event.preventDefault();
			list.pick(list.option, nativeEvent);
		}
		if (key !== "ArrowDown" && key !== "ArrowUp") return;
		if (altKey) {
			event.preventDefault();
			if (key === "ArrowDown") show("trigger-press", nativeEvent);
			else turn(false, "trigger-press", nativeEvent);
		} else if (visible) list.move(event);
		else if (!event.shiftKey && !event.ctrlKey && !event.metaKey) {
			event.preventDefault();
			const current = list.enabled.find(({ value }) => values.includes(value));
			const edge = key === "ArrowUp" ? list.enabled.at(-1) : list.enabled[0];
			list.highlight(current ?? edge);
			show("trigger-press", nativeEvent);
		}
	};

	return {
		list,
		visible,
		show,
		input: {
			type: "text",
			role: "combobox",
			autoComplete: "off",
			"aria-autocomplete": "list",
			"aria-haspopup": "listbox",
			"aria-expanded": visible,
			"aria-controls": list.mounted ? list.id : undefined,
			"aria-activedescendant": visible ? list.activeId : undefined,
			onKeyDown,
			onClick: ({ nativeEvent }: MouseEvent) =>
				show("trigger-press", nativeEvent),
		} as const,
		toggle: (
			label: string,
			glyph: string,
			input: RefObject<HTMLInputElement | null>,
		): ReactNode => (
			<button
				type="button"
				tabIndex={-1}
				aria-label={label}
				aria-expanded={visible}
				aria-controls={list.mounted ? list.id : undefined}
				disabled={locked}
				className="cv-button cv-button--ghost cv-button--icon"
				onMouseDown={(event) => event.preventDefault()}
				onClick={({ nativeEvent }) => {
					input.current?.focus();
					if (visible) turn(false, "trigger-press", nativeEvent);
					else show("trigger-press", nativeEvent);
				}}
			>
				<span className={glyph} aria-hidden="true" />
			</button>
		),
		popup: (named: {
			"aria-label"?: string;
			"aria-labelledby"?: string;
		}): ReactNode => (
			<>
				<LiveRegion priority="polite">{visible && message}</LiveRegion>
				<Listbox {...named} list={list} aria-busy={busy || undefined}>
					{message && (
						<div className="cv-menu-status" aria-hidden="true">
							{message}
						</div>
					)}
				</Listbox>
			</>
		),
	};
}
