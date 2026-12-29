import * as Base from "@ui-sdk/react/switch";
import { cx, type PartProps } from "../lib/props.js";
import { type ChoiceProps, choice } from "./choice.js";

export type SwitchProps = Omit<PartProps<typeof Base.Switch>, "children"> &
	ChoiceProps;

export function Switch({ className, children, ...props }: SwitchProps) {
	return choice(
		<Base.Switch className={cx("cv-switch", className)} {...props} />,
		children,
	);
}
