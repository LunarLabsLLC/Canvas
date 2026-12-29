"use client";

import { Avatar } from "@lunarlabs/canvas-ui/avatar";
import { Switch } from "@lunarlabs/canvas-ui/switch";
import { useState } from "react";
import { type FeedProps, Operations } from "../operations";
import { SettingsForm, TextField } from "../settings";
import type { Editable } from "../task";

const sample = {
	name: "Robin Chen",
	email: "robin@example.com",
	digest: true,
	mentions: true,
};
export default function AccountSettings({
	data = sample,
	onSave,
	...feed
}: FeedProps & Editable<typeof sample>) {
	const [profile, setProfile] = useState(data);
	return (
		<Operations
			{...feed}
			title="Account settings"
			sample={data === sample && "Sample account"}
			empty="No account found."
		>
			<SettingsForm
				success="Account settings saved."
				onSave={async (values) => {
					const next = {
						name: String(values.get("name")).trim(),
						email: String(values.get("email")),
						digest: values.has("digest"),
						mentions: values.has("mentions"),
					};
					await onSave?.(next);
					setProfile(next);
				}}
			>
				<section>
					<div className="cb-profile">
						<Avatar size="lg" name={profile.name} />
						<h2>{profile.name}</h2>
					</div>
					<div>
						<TextField
							name="name"
							label="Display name"
							defaultValue={data.name}
							autoComplete="name"
							pattern=".*\S.*"
						/>
						<TextField
							name="email"
							label="Email address"
							type="email"
							defaultValue={data.email}
							autoComplete="email"
						/>
					</div>
				</section>
				<section>
					<h2>Email notifications</h2>
					<div>
						<Switch name="mentions" defaultChecked={data.mentions}>
							Mentions and replies
						</Switch>
						<Switch name="digest" defaultChecked={data.digest}>
							Weekly project digest
						</Switch>
					</div>
				</section>
			</SettingsForm>
		</Operations>
	);
}
