import type { ReactNode } from "react";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "../../overlays/popover.js";
import { FieldScope } from "../form/field.js";
import type { OverlayReason } from "../overlay/parts.js";
import { type ChangeHandler, useControlled } from "../state/change.js";

export type PickerReason = OverlayReason | "date-press";

export interface PickerOpenProps {
	open?: boolean;
	defaultOpen?: boolean;
	onOpenChange?: ChangeHandler<boolean, PickerReason>;
}

export const usePickerOpen = ({
	open,
	defaultOpen = false,
	onOpenChange,
}: PickerOpenProps) => useControlled(open, defaultOpen, onOpenChange);

export const CalendarPopover = ({
	label,
	open,
	turn,
	disabled,
	children,
}: {
	label: string;
	open: boolean;
	turn(open: boolean, reason: PickerReason, event?: Event): boolean;
	disabled?: boolean;
	children: ReactNode;
}) => (
	<Popover
		open={open}
		onOpenChange={(next, { reason, event }) => turn(next, reason, event)}
	>
		<PopoverTrigger
			aria-label={label}
			disabled={disabled}
			className="cv-button cv-button--ghost cv-button--icon"
		>
			<span className="cv-glyph cv-glyph--calendar" aria-hidden="true" />
		</PopoverTrigger>
		<PopoverContent
			align="end"
			aria-label={label}
			initialFocus='[role="gridcell"][tabindex="0"]'
		>
			<FieldScope value={null}>{children}</FieldScope>
		</PopoverContent>
	</Popover>
);

export const isChosen = (target: EventTarget) =>
	(target as Element).closest('[aria-selected="true"]') !== null;
