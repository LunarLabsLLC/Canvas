import * as Base from "@ui-sdk/react/tooltip";
import type { ReactElement, ReactNode } from "react";
import { cx, type PartProps } from "../lib/props.js";

export type TooltipProps = Omit<
	PartProps<typeof Base.TooltipContent>,
	"children" | "content"
> &
	Pick<
		Base.TooltipProps,
		| "open"
		| "defaultOpen"
		| "onOpenChange"
		| "delay"
		| "closeDelay"
		| "disabled"
		| "type"
	> & {
		content: ReactNode;
		children: ReactElement;
	};

export function Tooltip({
	content,
	children,
	open,
	defaultOpen,
	onOpenChange,
	delay,
	closeDelay,
	disabled,
	type,
	className,
	...props
}: TooltipProps) {
	return (
		<Base.Tooltip
			open={open}
			defaultOpen={defaultOpen}
			onOpenChange={onOpenChange}
			delay={delay}
			closeDelay={closeDelay}
			disabled={disabled}
			type={type}
		>
			<Base.TooltipTrigger render={children} />
			<Base.TooltipContent
				sideOffset={6}
				className={cx("cv-tooltip", className)}
				{...props}
			>
				{content}
			</Base.TooltipContent>
		</Base.Tooltip>
	);
}
