import * as Base from "@ui-sdk/react/popover";
import { cx, type PartProps } from "../lib/props.js";

export {
	Popover,
	PopoverClose,
	type PopoverProps,
	PopoverTrigger,
} from "@ui-sdk/react/popover";

export type PopoverContentProps = PartProps<typeof Base.PopoverContent>;
export type PopoverTitleProps = PartProps<typeof Base.PopoverTitle>;
export type PopoverDescriptionProps = PartProps<typeof Base.PopoverDescription>;

export function PopoverContent({ className, ...props }: PopoverContentProps) {
	return (
		<Base.PopoverContent
			sideOffset={6}
			className={cx("cv-popover", className)}
			{...props}
		/>
	);
}

export function PopoverTitle({ className, ...props }: PopoverTitleProps) {
	return (
		<Base.PopoverTitle
			className={cx("cv-popover-title", className)}
			{...props}
		/>
	);
}

export function PopoverDescription({
	className,
	...props
}: PopoverDescriptionProps) {
	return (
		<Base.PopoverDescription
			className={cx("cv-popover-description", className)}
			{...props}
		/>
	);
}
