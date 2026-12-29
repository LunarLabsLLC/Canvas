"use client";

import { type ComponentProps, createContext } from "react";
import {
	ModalContent,
	type ModalContentProps,
} from "../internal/overlay/modal.js";
import {
	type ButtonPartProps,
	type DescriptionPartProps,
	OverlayClose,
	OverlayDescription,
	type OverlayProps,
	type OverlayReason,
	OverlayTitle,
	OverlayTrigger,
	type TitlePartProps,
} from "../internal/overlay/parts.js";
import { type Overlay, useOverlay } from "../internal/overlay/state.js";
import { useScope } from "../internal/state/scope.js";
import { cx } from "../lib/props.js";

const AlertDialogScope = createContext<Overlay<OverlayReason> | null>(null);
const useAlertDialog = () => useScope(AlertDialogScope, "AlertDialog");

export type AlertDialogProps = Omit<OverlayProps, "closeOnOutsidePress">;
export type AlertDialogTriggerProps = ButtonPartProps;
export type AlertDialogCloseProps = ButtonPartProps;
export type AlertDialogTitleProps = TitlePartProps;
export type AlertDialogDescriptionProps = DescriptionPartProps;
export type AlertDialogContentProps = ModalContentProps;

export function AlertDialog({ children, ...options }: AlertDialogProps) {
	const overlay = useOverlay({ ...options, closeOnOutsidePress: false });
	return <AlertDialogScope value={overlay}>{children}</AlertDialogScope>;
}

export function AlertDialogTrigger(props: AlertDialogTriggerProps) {
	return <OverlayTrigger overlay={useAlertDialog()} {...props} />;
}

export function AlertDialogClose(props: AlertDialogCloseProps) {
	return <OverlayClose overlay={useAlertDialog()} {...props} />;
}

export function AlertDialogTitle({
	className,
	...props
}: AlertDialogTitleProps) {
	return (
		<OverlayTitle
			overlay={useAlertDialog()}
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
		<OverlayDescription
			overlay={useAlertDialog()}
			className={cx("cv-dialog-description", className)}
			{...props}
		/>
	);
}

export function AlertDialogContent({
	className,
	...props
}: AlertDialogContentProps) {
	return (
		<ModalContent
			role="alertdialog"
			overlay={useAlertDialog()}
			className={cx("cv-dialog cv-dialog--sm", className)}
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
