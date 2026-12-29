"use client";

import { Toggle, type ToggleProps } from "../internal/form/toggle.js";
import { cx } from "../lib/props.js";

export type SwitchProps = ToggleProps<boolean>;

export function Switch({ className, ...props }: SwitchProps) {
	return (
		<Toggle role="switch" className={cx("cv-switch", className)} {...props} />
	);
}
