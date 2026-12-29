import * as Base from "@ui-sdk/react/alert-dialog";
import type { ComponentProps } from "react";
import { cx, type PartProps } from "../lib/props.js";

export {
	AlertDialog,
	AlertDialogClose,
	type AlertDialogProps,
	AlertDialogTrigger,
} from "@ui-sdk/react/alert-dialog";

export type AlertDialogContentProps = PartProps<typeof Base.AlertDialogContent>;
export type AlertDialogTitleProps = PartProps<typeof Base.AlertDialogTitle>;
export type AlertDialogDescriptionProps = PartProps<
	typeof Base.AlertDialogDescription
>;

export function AlertDialogContent({
	className,
	...props
}: AlertDialogContentProps) {
	return (
		<>
			<Base.AlertDialogBackdrop className="cv-backdrop" />
			<Base.AlertDialogContent
				className={cx("cv-dialog cv-dialog--sm", className)}
				{...props}
			/>
		</>
	);
}

export function AlertDialogTitle({
	className,
	...props
}: AlertDialogTitleProps) {
	return (
		<Base.AlertDialogTitle
			className={cx("cv-dialog-title", className)}
			{...props}
		/>
	);
}

export function AlertDialogDescription({
	className,
	...props
}: AlertDialogDescriptionProps) {
	return (
		<Base.AlertDialogDescription
			className={cx("cv-dialog-description", className)}
			{...props}
		/>
	);
}

export function AlertDialogActions({
	className,
	...props
}: ComponentProps<"div">) {
	return <div className={cx("cv-dialog-actions", className)} {...props} />;
}
