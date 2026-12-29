"use client";

import { Avatar } from "@lunarlabs/canvas-ui/avatar";
import { Button } from "@lunarlabs/canvas-ui/button";
import { useState } from "react";
import { Confirm } from "../confirm";
import { type FeedProps, Operations } from "../operations";
import { TextField } from "../settings";
import { type Editable, useTask } from "../task";

interface Member {
	name: string;
	email: string;
	role: string;
	invited?: boolean;
}
type Change =
	| { action: "invite"; email: string; role: string }
	| { action: "remove"; email: string };
const sample: Member[] = [
	{ name: "Robin Chen", email: "robin@example.com", role: "Owner" },
	{ name: "Mara Hunt", email: "mara@example.com", role: "Editor" },
	{ name: "Ellis Lake", email: "ellis@example.com", role: "Viewer" },
	{
		name: "Dev Patel",
		email: "dev@example.com",
		role: "Editor",
		invited: true,
	},
];
export default function UserManagement({
	data = sample,
	onSave,
	...feed
}: FeedProps & Editable<Member[], Change>) {
	const [members, setMembers] = useState(data);
	const task = useTask();
	return (
		<Operations
			{...feed}
			title="User management"
			sample={data === sample && "Sample members"}
			empty="No directory available."
		>
			<form
				data-density="comfortable"
				className="cb-invite"
				method="post"
				onSubmit={(event) => {
					event.preventDefault();
					const form = event.currentTarget;
					const values = new FormData(form);
					const email = String(values.get("invite"));
					const role = String(values.get("role"));
					if (
						members.some(
							(member) => member.email.toLowerCase() === email.toLowerCase(),
						)
					) {
						const field = form.elements.namedItem("invite") as HTMLInputElement;
						field.setCustomValidity("This address is already on the list.");
						field.reportValidity();
						return;
					}
					task.run(async () => {
						await onSave?.({ action: "invite", email, role });
						setMembers([
							...members,
							{ name: email, email, role, invited: true },
						]);
						form.reset();
					}, `Invitation sent to ${email}.`);
				}}
			>
				<TextField
					label="Invite by email"
					name="invite"
					autoComplete="off"
					placeholder="team@example.com"
					type="email"
					onInput={(event) => event.currentTarget.setCustomValidity("")}
					disabled={task.pending}
				/>
				<label>
					Project role
					<select className="cv-input" name="role" disabled={task.pending}>
						<option>Viewer</option>
						<option>Editor</option>
					</select>
				</label>
				<Button type="submit" loading={task.pending}>
					Send invite
				</Button>
			</form>
			{task.feedback}
			<div className="cb-ops-row">
				<h2>Members and invitations</h2>
				<span>{members.length} total</span>
			</div>
			<ul className="cb-members" aria-busy={task.pending}>
				{members.map((member) => (
					<li key={member.email}>
						<Avatar name={member.name} />
						<div>
							<strong>{member.name}</strong>
							{member.name !== member.email && <p>{member.email}</p>}
						</div>
						<span>
							{member.invited ? "Invited · " : ""}
							{member.role}
						</span>
						{member.role !== "Owner" && (
							<Confirm
								action={member.invited ? "Revoke" : "Remove"}
								subject={member.email}
								description={
									member.invited
										? "This invitation will no longer work."
										: "This person will lose access to the workspace."
								}
								disabled={task.pending}
								onConfirm={() =>
									task.run(
										async () => {
											await onSave?.({ action: "remove", email: member.email });
											setMembers(members.filter((row) => row !== member));
										},
										member.invited ? "Invitation revoked." : "Member removed.",
									)
								}
							/>
						)}
					</li>
				))}
			</ul>
			{members.length === 0 && <p>No members yet.</p>}
		</Operations>
	);
}
