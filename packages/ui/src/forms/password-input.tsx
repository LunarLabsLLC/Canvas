"use client";

import { useRef } from "react";
import { useFormEvent } from "../internal/form/events.js";
import { useFieldControl } from "../internal/form/field.js";
import { mergeRefs } from "../internal/render/render-element.js";
import { type ChangeHandler, useControlled } from "../internal/state/change.js";
import { cx } from "../lib/props.js";
import { Input, type InputProps } from "./input.js";

export type PasswordInputProps = Omit<InputProps, "type"> & {
	visible?: boolean;
	defaultVisible?: boolean;
	onVisibleChange?: ChangeHandler<boolean, "toggle-press" | "form-submit">;
	toggleLabel?: string;
};

export function PasswordInput({
	visible: controlled,
	defaultVisible = false,
	onVisibleChange,
	toggleLabel = "Show password",
	className,
	ref,
	...props
}: PasswordInputProps) {
	const input = useRef<HTMLInputElement>(null);
	const [visible, change] = useControlled(
		controlled,
		defaultVisible,
		onVisibleChange,
	);
	const { disabled } = useFieldControl(props, true);
	useFormEvent("submit", input, (event) => change(false, "form-submit", event));
	return (
		<div className={cx("cv-affix", className)}>
			<Input
				ref={mergeRefs(input, ref)}
				type={visible ? "text" : "password"}
				autoCapitalize="none"
				spellCheck={false}
				{...props}
			/>
			<button
				type="button"
				aria-label={toggleLabel}
				aria-pressed={visible}
				disabled={disabled}
				className="cv-button cv-button--ghost cv-button--icon"
				onClick={({ nativeEvent }) =>
					change(!visible, "toggle-press", nativeEvent)
				}
			>
				<span className="cv-glyph cv-glyph--show" aria-hidden="true" />
			</button>
		</div>
	);
}
