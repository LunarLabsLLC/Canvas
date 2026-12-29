"use client";

import { Button } from "@lunarlabs/canvas-ui/button";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldLabel,
} from "@lunarlabs/canvas-ui/field";
import { Input, type InputProps } from "@lunarlabs/canvas-ui/input";
import type { ReactNode } from "react";
import { useTask } from "./task";

export function TextField({
	label,
	hint,
	...input
}: InputProps & { label: string; hint?: string }) {
	return (
		<Field>
			<FieldLabel>{label}</FieldLabel>
			<Input required {...input} />
			{hint && <FieldDescription>{hint}</FieldDescription>}
			<FieldError />
		</Field>
	);
}

export function SettingsForm({
	children,
	onSave,
	submit = "Save changes",
	success,
}: {
	children: ReactNode;
	onSave: (values: FormData) => Promise<void>;
	submit?: string;
	success: string;
}) {
	const task = useTask();
	return (
		<form
			data-density="comfortable"
			className="cb-settings"
			method="post"
			onInput={task.clear}
			onSubmit={(event) => {
				event.preventDefault();
				const values = new FormData(event.currentTarget);
				task.run(() => onSave(values), success);
			}}
		>
			<fieldset disabled={task.pending}>{children}</fieldset>
			<div className="cb-actions">
				<Button type="submit" loading={task.pending}>
					{submit}
				</Button>
				{task.feedback}
			</div>
		</form>
	);
}
