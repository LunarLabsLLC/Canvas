import type { ComponentProps } from "react";
import { cx } from "../lib/props.js";

export type KbdProps = ComponentProps<"kbd">;

export function Kbd({ className, ...props }: KbdProps) {
	return <kbd className={cx("cv-kbd", className)} {...props} />;
}
