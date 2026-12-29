"use client";

import {
	AlertDialog,
	AlertDialogActions,
	AlertDialogClose,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@lunarlabs/canvas-ui/alert-dialog";
import { Button } from "@lunarlabs/canvas-ui/button";

export function Confirm({
	action,
	subject,
	description,
	disabled,
	onConfirm,
}: {
	action: string;
	subject: string;
	description: string;
	disabled: boolean;
	onConfirm: () => void;
}) {
	return (
		<AlertDialog>
			<AlertDialogTrigger
				render={
					<Button
						variant="secondary"
						data-density="comfortable"
						disabled={disabled}
						aria-label={`${action} ${subject}`}
					/>
				}
			>
				{action}
			</AlertDialogTrigger>
			<AlertDialogContent>
				<AlertDialogTitle>
					{action} {subject}?
				</AlertDialogTitle>
				<AlertDialogDescription>{description}</AlertDialogDescription>
				<AlertDialogActions>
					<AlertDialogClose render={<Button variant="secondary" />}>
						Cancel
					</AlertDialogClose>
					<AlertDialogClose
						render={<Button variant="danger" />}
						onClick={onConfirm}
					>
						{action}
					</AlertDialogClose>
				</AlertDialogActions>
			</AlertDialogContent>
		</AlertDialog>
	);
}
