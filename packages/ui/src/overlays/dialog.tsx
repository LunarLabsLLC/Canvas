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

const DialogScope = createContext<Overlay<OverlayReason> | null>(null);
const useDialog = () => useScope(DialogScope, "Dialog");

export type DialogProps = OverlayProps;
export type DialogTriggerProps = ButtonPartProps;
export type DialogCloseProps = ButtonPartProps;
export type DialogTitleProps = TitlePartProps;
export type DialogDescriptionProps = DescriptionPartProps;
export type DialogContentProps = ModalContentProps & {
	size?: "sm" | "md" | "lg";
};

export function Dialog({ children, ...options }: DialogProps) {
	return <DialogScope value={useOverlay(options)}>{children}</DialogScope>;
}

export function DialogTrigger(props: DialogTriggerProps) {
	return <OverlayTrigger overlay={useDialog()} {...props} />;
}

export function DialogClose(props: DialogCloseProps) {
	return <OverlayClose overlay={useDialog()} {...props} />;
}

export function DialogTitle({ className, ...props }: DialogTitleProps) {
	return (
		<OverlayTitle
			overlay={useDialog()}
			className={cx("cv-dialog-title", className)}
			{...props}
		/>
	);
}

export function DialogDescription({
	className,
	...props
}: DialogDescriptionProps) {
	return (
		<OverlayDescription
			overlay={useDialog()}
			className={cx("cv-dialog-description", className)}
			{...props}
		/>
	);
}

export function DialogContent({
	size = "md",
	className,
	...props
}: DialogContentProps) {
	return (
		<ModalContent
			overlay={useDialog()}
			className={cx(
				"cv-dialog",
				size !== "md" && `cv-dialog--${size}`,
				className,
			)}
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
