import * as Base from "@ui-sdk/react/dialog";
import type { ComponentProps } from "react";
import { cx, type PartProps } from "../lib/props.js";

export {
	Dialog,
	DialogClose,
	type DialogProps,
	DialogTrigger,
} from "@ui-sdk/react/dialog";

export type DialogContentProps = PartProps<typeof Base.DialogContent> & {
	size?: "sm" | "md" | "lg";
};
export type DialogTitleProps = PartProps<typeof Base.DialogTitle>;
export type DialogDescriptionProps = PartProps<typeof Base.DialogDescription>;

export function DialogContent({
	size = "md",
	className,
	...props
}: DialogContentProps) {
	return (
		<>
			<Base.DialogBackdrop className="cv-backdrop" />
			<Base.DialogContent
				className={cx(
					"cv-dialog",
					size !== "md" && `cv-dialog--${size}`,
					className,
				)}
				{...props}
			/>
		</>
	);
}

export function DialogTitle({ className, ...props }: DialogTitleProps) {
	return (
		<Base.DialogTitle className={cx("cv-dialog-title", className)} {...props} />
	);
}

export function DialogDescription({
	className,
	...props
}: DialogDescriptionProps) {
	return (
		<Base.DialogDescription
			className={cx("cv-dialog-description", className)}
			{...props}
		/>
	);
}

export function DialogBody({ className, ...props }: ComponentProps<"div">) {
	return <div className={cx("cv-dialog-body", className)} {...props} />;
}

export function DialogActions({ className, ...props }: ComponentProps<"div">) {
	return <div className={cx("cv-dialog-actions", className)} {...props} />;
}
