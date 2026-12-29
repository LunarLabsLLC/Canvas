import {
	type KeyboardEvent,
	type MouseEvent,
	type ReactNode,
	useId,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import { type RovingOptions, rovingIndex } from "../focus/roving.js";
import { floating, useFloating } from "../overlay/floating.js";
import type { Overlay } from "../overlay/state.js";
import { reveal } from "../scroll/reveal.js";
import {
	isGroup,
	type ListItems,
	type ListOption,
	optionOf,
	optionsIn,
} from "./options.js";

interface ListboxOptions extends Pick<RovingOptions, "loop"> {
	overlay: Pick<Overlay, "open" | "trigger" | "dismiss">;
	items: ListItems;
	values: readonly string[];
	multiple?: boolean;
	searching?: boolean;
	startAtFirst?: boolean;
	onPick(option: ListOption, event: Event): void;
}

type Modality = "keyboard" | "pointer";

export type ListboxState = ReturnType<typeof useListbox>;

export function useListbox({
	overlay,
	items,
	values,
	multiple,
	loop = true,
	searching = false,
	startAtFirst = false,
	onPick,
}: ListboxOptions) {
	const { open } = overlay;
	const popup = useRef<HTMLDivElement>(null);
	const id = useId();
	const [highlighted, setHighlighted] = useState<string>();
	const [modality, setModality] = useState<Modality>("pointer");
	const mounted = useFloating(overlay, popup, { align: "start" });
	const options = optionsIn(items);
	const enabled = options.filter((option) => !option.disabled);
	const option =
		enabled.find(({ value }) => value === highlighted) ??
		(searching && startAtFirst ? enabled[0] : undefined);
	const chosen = searching
		? undefined
		: enabled.find(({ value }) => values.includes(value));
	const active = option ? options.indexOf(option) : -1;

	useLayoutEffect(() => {
		const chosen = popup.current?.querySelector("[aria-selected=true]");
		if (open && chosen) reveal(popup.current as HTMLElement, chosen);
	}, [open]);
	useLayoutEffect(() => {
		const row = popup.current?.querySelectorAll("[role=option]")[active];
		if (open && row && modality === "keyboard")
			reveal(popup.current as HTMLElement, row);
	}, [open, active, modality]);

	const highlight = (
		next: ListOption | undefined,
		by: Modality = "keyboard",
	) => {
		setModality(by);
		setHighlighted(next?.value);
	};
	const start = (key?: string) => {
		const edge = key === "ArrowUp" ? enabled.at(-1) : enabled[0];
		highlight(chosen ?? (key ? edge : undefined), key ? "keyboard" : "pointer");
	};
	const pick = (picked: ListOption | undefined, event: Event) => {
		if (picked && !picked.disabled) onPick(picked, event);
	};

	return {
		id,
		popup,
		items,
		values,
		multiple,
		mounted,
		modality,
		open,
		options,
		enabled,
		option,
		activeId: open && option ? `${id}-${active}` : undefined,
		highlight,
		start,
		pick,
		move: (event: KeyboardEvent) => {
			const at = option ? enabled.indexOf(option) : -1;
			const next = rovingIndex(event, at, enabled.length, { loop });
			if (next === undefined) return;
			event.preventDefault();
			if (at < 0 && event.key.startsWith("Arrow")) start(event.key);
			else highlight(enabled[next]);
		},
	};
}

export function Listbox({
	list,
	children,
	...props
}: {
	list: ListboxState;
	"aria-label"?: string;
	"aria-labelledby"?: string;
	"aria-busy"?: boolean;
	children?: ReactNode;
}) {
	const { id, popup, items, values, multiple, modality, options } = list;
	if (!list.mounted) return null;

	const renderOption = (option: ListOption): ReactNode => {
		const selected = values.includes(option.value);
		const own = {
			id: `${id}-${options.findIndex(({ value }) => value === option.value)}`,
			role: "option",
			className: "cv-menu-item",
			tabIndex: -1,
			"aria-selected": selected,
			"aria-disabled": option.disabled || undefined,
			"data-highlighted": option.value === list.option?.value ? "" : undefined,
			onPointerMove: () =>
				list.highlight(option.disabled ? undefined : option, "pointer"),
			onClick: (event: MouseEvent) => {
				event.preventDefault();
				list.pick(option, event.nativeEvent);
			},
		};
		return (
			<div key={option.value} {...own}>
				<span className="cv-menu-item-text">{option.label}</span>
				{selected && (
					<span className="cv-glyph cv-glyph--check" aria-hidden="true" />
				)}
			</div>
		);
	};

	const hold = {
		onMouseDown: (event: MouseEvent) => event.preventDefault(),
		onPointerLeave: () => list.highlight(undefined, "pointer"),
	};
	return (
		<div
			{...hold}
			ref={popup}
			popover="manual"
			tabIndex={-1}
			className="cv-menu"
			style={floating}
			data-modality={modality}
			data-ending-style={list.open ? undefined : ""}
		>
			<div
				{...props}
				id={id}
				role="listbox"
				tabIndex={-1}
				aria-multiselectable={multiple || undefined}
			>
				{items.map((item, index) =>
					isGroup(item) ? (
						<div
							key={item.label}
							{...{
								role: "group",
								"aria-labelledby": `${id}-group-${index}`,
							}}
						>
							<div id={`${id}-group-${index}`} className="cv-menu-label">
								{item.label}
							</div>
							{item.items.map(optionOf).map(renderOption)}
						</div>
					) : (
						renderOption(optionOf(item))
					),
				)}
			</div>
			{children}
		</div>
	);
}
