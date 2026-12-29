"use client";

import { Field, FieldError, FieldLabel } from "@lunarlabs/canvas-ui/field";
import { PasswordInput } from "@lunarlabs/canvas-ui/password-input";
import { useState } from "react";
import { Confirm } from "../confirm";
import { type FeedProps, Operations } from "../operations";
import { SettingsForm } from "../settings";
import { type Editable, useTask } from "../task";

const sample = {
	email: "robin@example.com",
	sessions: [
		{
			id: "desktop",
			device: "Firefox on Linux",
			location: "Toronto",
			current: true,
		},
		{
			id: "mobile",
			device: "Safari on iPhone",
			location: "Montréal",
			current: false,
		},
		{
			id: "tablet",
			device: "Chrome on Android",
			location: "Ottawa",
			current: false,
		},
	],
};
type Change =
	{ currentPassword: string; newPassword: string } | { revoke: string };
export default function SecurityCenter({
	data = sample,
	onSave,
	...feed
}: FeedProps & Editable<typeof sample, Change>) {
	const [sessions, setSessions] = useState(data.sessions);
	const task = useTask();
	const [revision, reset] = useState(0);
	return (
		<Operations
			{...feed}
			title="Security center"
			sample={data === sample && "Demo · Use test details only"}
			empty="No security settings available."
		>
			<SettingsForm
				success="Password changed."
				submit="Change password"
				onSave={async (values) => {
					await onSave?.({
						currentPassword: String(values.get("current")),
						newPassword: String(values.get("next")),
					});
					reset(revision + 1);
				}}
			>
				<section>
					<div>
						<h2>Password</h2>
						<p>{data.email}</p>
					</div>
					<div key={revision}>
						<input
							type="hidden"
							name="username"
							autoComplete="username"
							value={data.email}
						/>
						<Field name="current">
							<FieldLabel>Current password</FieldLabel>
							<PasswordInput required autoComplete="current-password" />
							<FieldError />
						</Field>
						<Field name="next">
							<FieldLabel>New password</FieldLabel>
							<PasswordInput
								required
								autoComplete="new-password"
								toggleLabel="Show new password"
							/>
							<FieldError />
						</Field>
					</div>
				</section>
			</SettingsForm>
			<section className="cb-devices">
				<h2>Active sessions</h2>
				<div>
					<ul aria-busy={task.pending}>
						{sessions.map((session) => (
							<li key={session.id}>
								<div>
									<strong>{session.device}</strong>
									<p>{session.location}</p>
								</div>
								{session.current ? (
									<span>This device</span>
								) : (
									<Confirm
										action="Sign out"
										subject={session.device}
										description={`End the session in ${session.location}.`}
										disabled={task.pending}
										onConfirm={() =>
											task.run(async () => {
												await onSave?.({ revoke: session.id });
												setSessions(
													sessions.filter((row) => row.id !== session.id),
												);
											}, "Session ended.")
										}
									/>
								)}
							</li>
						))}
					</ul>
					{!sessions.length && <p>No active sessions.</p>}
					{task.feedback}
				</div>
			</section>
		</Operations>
	);
}
