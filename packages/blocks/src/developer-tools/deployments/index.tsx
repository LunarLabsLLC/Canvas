"use client";

import { Select } from "@lunarlabs/canvas-ui/select";
import { useState } from "react";
import { type FeedProps, Operations } from "../../application/operations";
import { PagedList, type RunState, RunStatus } from "../delivery";
import { Log } from "../log";

interface Deployment {
	id: string;
	project: string;
	target: string;
	time: string;
	state: RunState;
	lines: string[];
}
const sample: Deployment[] = [
	{
		id: "deploy-86",
		project: "Search index",
		target: "Production",
		time: "2026-06-08T14:18Z",
		state: "queued",
		lines: ["Waiting for the production slot."],
	},
	{
		id: "deploy-85",
		project: "Public site",
		target: "Production",
		time: "2026-06-08T14:16Z",
		state: "running",
		lines: ["Preparing release…", "Checking routes…"],
	},
	{
		id: "deploy-84",
		project: "Image API",
		target: "Preview",
		time: "2026-06-08T14:03Z",
		state: "failed",
		lines: [
			"Starting image worker",
			"Readiness check failed.",
			"Previous release retained.",
		],
	},
	{
		id: "deploy-83",
		project: "Public site",
		target: "Preview",
		time: "2026-06-08T13:42Z",
		state: "succeeded",
		lines: ["Readiness check passed.", "Traffic switched to the new revision."],
	},
	{
		id: "deploy-82",
		project: "Search index",
		target: "Preview",
		time: "2026-06-08T13:36Z",
		state: "cancelled",
		lines: ["Superseded by a newer revision."],
	},
];
const format = new Intl.DateTimeFormat("en-GB", {
	day: "numeric",
	month: "short",
	hour: "2-digit",
	minute: "2-digit",
	timeZone: "UTC",
});
function Release({ row }: { row: Deployment }) {
	const [open, setOpen] = useState(false);
	return (
		<details onToggle={(event) => setOpen(event.currentTarget.open)}>
			<summary>
				<strong>{row.project}</strong>
				<RunStatus state={row.state} />
				<span>{row.target}</span>
				<code>{row.id}</code>
				<time dateTime={row.time} suppressHydrationWarning>
					{format.format(new Date(row.time))}
				</time>
			</summary>
			{open && <Log lines={row.lines} name={`${row.id} · Rollout log`} />}
		</details>
	);
}
export default function Deployments({
	data = sample,
	...feed
}: FeedProps & { data?: Deployment[] }) {
	const [target, setTarget] = useState("");
	const rows = target ? data.filter((row) => row.target === target) : data;
	return (
		<Operations
			className="cb-delivery"
			{...feed}
			title="Deployments"
			sample={data === sample}
			empty="No deployments available."
			state={feed.state ?? (!data.length ? "empty" : undefined)}
		>
			<div className="cb-ops-row" data-density="comfortable">
				<h2>Release history</h2>
				<Select
					aria-label="Environment"
					value={target}
					onValueChange={(value) => setTarget(value ?? "")}
					items={[
						{ label: "All environments", value: "" },
						...new Set(data.map((row) => row.target)),
					]}
				/>
			</div>
			{!rows.length && <p role="status">No releases in this environment.</p>}
			<PagedList key={target} rows={rows}>
				{(entries) => (
					<div className="cb-deployments">
						{entries.map((row) => (
							<Release key={row.id} row={row} />
						))}
					</div>
				)}
			</PagedList>
		</Operations>
	);
}
