import * as Base from "@ui-sdk/react/textarea";
import { cx, type PartProps } from "../lib/props.js";

export type TextareaProps = PartProps<typeof Base.Textarea>;

export function Textarea({ className, ...props }: TextareaProps) {
	return <Base.Textarea className={cx("cv-input", className)} {...props} />;
}
