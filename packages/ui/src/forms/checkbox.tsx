import * as Base from "@ui-sdk/react/checkbox";
import { cx, type PartProps } from "../lib/props.js";
import { type ChoiceProps, choice } from "./choice.js";

export type CheckboxProps = Omit<
	PartProps<typeof Base.Checkbox>,
	"children" | "parent"
> &
	ChoiceProps;

export function Checkbox({ className, children, ...props }: CheckboxProps) {
	return choice(
		<Base.Checkbox className={cx("cv-checkbox", className)} {...props} />,
		children,
	);
}
