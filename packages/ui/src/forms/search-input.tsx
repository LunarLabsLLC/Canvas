"use client";

import { useRef, useState } from "react";
import { useFormEvent } from "../internal/form/events.js";
import { writeText } from "../internal/form/text.js";
import { mergeRefs } from "../internal/render/render-element.js";
import { cx } from "../lib/props.js";
import { Input, type InputProps } from "./input.js";

export interface SearchInputProps extends Omit<InputProps, "type"> {
	clearLabel?: string;
}

export function SearchInput({
	clearLabel = "Clear search",
	value,
	defaultValue = "",
	onValueChange,
	className,
	ref,
	...props
}: SearchInputProps) {
	const input = useRef<HTMLInputElement>(null);
	const [typed, setTyped] = useState(defaultValue);
	useFormEvent("reset", input, () => setTyped(defaultValue));
	return (
		<div className={cx("cv-affix", className)}>
			<span className="cv-glyph cv-glyph--search" aria-hidden="true" />
			<Input
				type="search"
				ref={mergeRefs(input, ref)}
				{...(value === undefined ? { defaultValue } : { value })}
				onValueChange={(next, details) => {
					setTyped(next);
					onValueChange?.(next, details);
				}}
				{...props}
			/>
			{(value ?? typed) !== "" && !props.disabled && !props.readOnly && (
				<button
					type="button"
					aria-label={clearLabel}
					className="cv-button cv-button--ghost cv-button--icon"
					onClick={() => {
						if (!input.current) return;
						writeText(input.current, "");
						input.current.focus();
					}}
				>
					<span className="cv-glyph cv-glyph--close" aria-hidden="true" />
				</button>
			)}
		</div>
	);
}
