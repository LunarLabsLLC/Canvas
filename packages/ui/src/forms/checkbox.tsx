"use client";

import { Toggle, type ToggleProps } from "../internal/form/toggle.js";
import { cx } from "../lib/props.js";

export type CheckboxProps = ToggleProps<boolean | "indeterminate">;

export function Checkbox({ className, ...props }: CheckboxProps) {
	return (
		<Toggle
			role="checkbox"
			className={cx("cv-checkbox", className)}
			{...props}
		/>
	);
}
