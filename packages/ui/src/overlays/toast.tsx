"use client";

import * as Base from "@ui-sdk/react/toast";
import { cx, type PartProps } from "../lib/props.js";

export { createToaster, toast } from "@ui-sdk/react/toast";

export type ToasterProps = Omit<
	PartProps<typeof Base.ToastRegion>,
	"children"
> & { closeLabel?: string };

export function Toaster({
	closeLabel = "Dismiss",
	className,
	...props
}: ToasterProps) {
	return (
		<Base.ToastRegion className={cx("cv-toasts", className)} {...props}>
			{({ type = "default" }) => (
				<Base.Toast className="cv-toast">
					{type === "loading" && (
						<span className="cv-spinner" aria-hidden="true" />
					)}
					{type !== "loading" && type !== "default" && (
						<span className={`cv-glyph cv-glyph--${type}`} aria-hidden="true" />
					)}
					<div className="cv-toast-content">
						<Base.ToastTitle className="cv-toast-title" />
						<Base.ToastDescription className="cv-toast-description" />
					</div>
					<Base.ToastAction className="cv-button cv-button--secondary cv-button--sm" />
					<Base.ToastClose
						aria-label={closeLabel}
						className="cv-button cv-button--ghost cv-button--sm cv-button--icon"
					>
						<span className="cv-glyph cv-glyph--close" aria-hidden="true" />
					</Base.ToastClose>
				</Base.Toast>
			)}
		</Base.ToastRegion>
	);
}
