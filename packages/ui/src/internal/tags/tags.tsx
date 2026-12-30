import {
	type KeyboardEvent,
	type MouseEvent,
	type RefObject,
	useRef,
	useState,
} from "react";
import { isRtl, rovingIndex } from "../focus/roving.js";
import { LiveRegion } from "../live/region.js";

export interface TagTexts {
	getRemoveLabel?: (label: string) => string;
	getRemovedMessage?: (label: string) => string;
}

interface TagsOptions extends TagTexts {
	tags: { value: string; label: string }[];
	input: RefObject<HTMLInputElement | null>;
	locked?: boolean;
	onRemove(value: string, event: Event): boolean;
}

export function useTags({
	tags,
	input,
	locked,
	onRemove,
	getRemoveLabel = (label) => `Remove ${label}`,
	getRemovedMessage = (label) => `${label} removed`,
}: TagsOptions) {
	const list = useRef<HTMLUListElement>(null);
	const [message, announce] = useState("");
	const buttons = () => [...(list.current?.querySelectorAll("button") ?? [])];

	const remove = (index: number, event: Event) => {
		const tag = tags[index];
		if (!tag || locked || !onRemove(tag.value, event)) return false;
		announce(getRemovedMessage(tag.label));
		return true;
	};
	const onTagKeyDown = (event: KeyboardEvent<HTMLElement>) => {
		const all = buttons();
		const at = all.indexOf(event.target as HTMLButtonElement);
		if (event.key === "Backspace" || event.key === "Delete") {
			event.preventDefault();
			const beside = all[event.key === "Delete" ? at + 1 : at - 1];
			const next = beside ?? all[at + 1] ?? all[at - 1] ?? input.current;
			if (remove(at, event.nativeEvent)) next?.focus();
			return;
		}
		const next = rovingIndex(event, at, all.length + 1, {
			orientation: "horizontal",
			loop: false,
		});
		if (next === undefined) return;
		event.preventDefault();
		(event.key === "End"
			? input.current
			: (all[next] ?? input.current)
		)?.focus();
	};

	return {
		announce,
		onInputKeyDown: (event: KeyboardEvent<HTMLInputElement>) => {
			const { value, selectionEnd } = event.currentTarget;
			if (selectionEnd !== 0 || event.nativeEvent.isComposing) return;
			if (event.key === "Backspace" && value === "" && !event.repeat) {
				if (remove(tags.length - 1, event.nativeEvent)) event.preventDefault();
			} else if (
				event.key === (isRtl(event.currentTarget) ? "ArrowRight" : "ArrowLeft")
			)
				buttons().at(-1)?.focus();
		},
		focusInput: (event: MouseEvent) => {
			if ((event.target as Element).closest("input, button")) return;
			event.preventDefault();
			input.current?.focus();
		},
		list: (
			<>
				{tags.length > 0 && (
					<ul ref={list} className="cv-tags" {...{ onKeyDown: onTagKeyDown }}>
						{tags.map(({ value, label }, index) => (
							<li key={value} className="cv-tag">
								<span className="cv-tag-text" dir="auto">
									{label}
								</span>
								{!locked && (
									<button
										type="button"
										tabIndex={-1}
										aria-label={getRemoveLabel(label)}
										onMouseDown={(event) => event.preventDefault()}
										onClick={({ nativeEvent }) => {
											if (remove(index, nativeEvent)) input.current?.focus();
										}}
									>
										<span
											className="cv-glyph cv-glyph--close"
											aria-hidden="true"
										/>
									</button>
								)}
							</li>
						))}
					</ul>
				)}
				<LiveRegion priority="polite">{message}</LiveRegion>
			</>
		),
	};
}
