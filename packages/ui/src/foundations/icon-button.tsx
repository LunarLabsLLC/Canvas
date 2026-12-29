import { cx } from "../lib/props.js";
import { Button, type ButtonProps } from "./button.js";

export interface IconButtonProps extends ButtonProps {
	"aria-label": string;
}

export function IconButton({
	variant = "ghost",
	className,
	...props
}: IconButtonProps) {
	return (
		<Button
			variant={variant}
			className={cx("cv-button--icon", className)}
			{...props}
		/>
	);
}
