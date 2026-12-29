"use client";

import { Switch } from "@lunarlabs/canvas-ui/switch";
import { useState } from "react";
import { type FeedProps, Operations } from "../operations";
import { SettingsForm, TextField } from "../settings";
import type { Editable } from "../task";

const sample = {
	name: "Northline Studio",
	slug: "northline",
	access: "Viewer",
	approval: true,
};
export default function OrganizationSettings({
	data = sample,
	onSave,
	...feed
}: FeedProps & Editable<typeof sample>) {
	const [slug, setSlug] = useState(data.slug);
	return (
		<Operations
			{...feed}
			title="Organization settings"
			sample={data === sample && "Sample organization"}
			empty="No organization selected."
		>
			<SettingsForm
				success="Workspace settings saved."
				onSave={async (values) => {
					await onSave?.({
						name: String(values.get("name")).trim(),
						slug: String(values.get("slug")),
						access: String(values.get("access")),
						approval: values.has("approval"),
					});
				}}
			>
				<section>
					<h2>Workspace</h2>
					<div>
						<TextField
							label="Organization name"
							name="name"
							autoComplete="organization"
							pattern=".*\S.*"
							defaultValue={data.name}
						/>
						<TextField
							label="Workspace address"
							name="slug"
							autoComplete="off"
							pattern="[a-z0-9]+(-[a-z0-9]+)*"
							hint="Use lowercase letters, numbers and single hyphens."
							value={slug}
							onValueChange={setSlug}
						/>
						<output className="cb-address">/workspaces/{slug}</output>
					</div>
				</section>
				<section>
					<h2>New members</h2>
					<div>
						<label className="cb-access">
							Default project role
							<select
								name="access"
								className="cv-input"
								defaultValue={data.access}
							>
								<option>Viewer</option>
								<option>Editor</option>
							</select>
						</label>
						<Switch name="approval" defaultChecked={data.approval}>
							Require approval for new members
						</Switch>
					</div>
				</section>
			</SettingsForm>
		</Operations>
	);
}
