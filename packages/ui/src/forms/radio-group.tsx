import * as Base from "@ui-sdk/react/radio";
import { cx, type PartProps } from "../lib/props.js";
import { type ChoiceProps, choice } from "./choice.js";

export type RadioGroupProps<Value extends string = string> = PartProps<
	typeof Base.RadioGroup<Value>
> & { orientation?: "vertical" | "horizontal" };

export type RadioProps = Omit<PartProps<typeof Base.Radio>, "children"> &
	ChoiceProps;

export function RadioGroup<Value extends string = string>({
	orientation = "vertical",
	className,
	...props
}: RadioGroupProps<Value>) {
	return (
		<Base.RadioGroup<Value>
			className={cx(
				"cv-choices",
				orientation === "horizontal" && "cv-choices--horizontal",
				className,
			)}
			{...props}
		/>
	);
}

export function Radio({ className, children, ...props }: RadioProps) {
	return choice(
		<Base.Radio className={cx("cv-radio", className)} {...props} />,
		children,
	);
}
