import * as Base from "@ui-sdk/react/input";
import { cx, type PartProps } from "../lib/props.js";

export type InputProps = PartProps<typeof Base.Input>;

export function Input({ className, ...props }: InputProps) {
	return <Base.Input className={cx("cv-input", className)} {...props} />;
}
