"use client";

import { Badge } from "@lunarlabs/canvas-ui/badge";
import { DataGrid } from "@lunarlabs/canvas-ui/data-grid";
import { SearchInput } from "@lunarlabs/canvas-ui/search-input";
import { Switch } from "@lunarlabs/canvas-ui/switch";
import { useState } from "react";
import {
	type FeedProps,
	Operations,
	useNarrow,
} from "../../application/operations";

interface Resource {
	name: string;
	kind: string;
	region: string;
	owner: string;
	health: "Healthy" | "Degraded" | "Offline";
}
const sample: Resource[] = [
	{
		name: "image-01",
		kind: "Worker",
		region: "Toronto",
		owner: "Media",
		health: "Offline",
	},
	{
		name: "search-02",
		kind: "Index",
		region: "Frankfurt",
		owner: "Platform",
		health: "Degraded",
	},
	{
		name: "web-01",
		kind: "Gateway",
		region: "Toronto",
		owner: "Web",
		health: "Healthy",
	},
	{
		name: "events-01",
		kind: "Queue",
		region: "Singapore",
		owner: "Platform",
		health: "Healthy",
	},
	{
		name: "image-02",
		kind: "Worker",
		region: "Singapore",
		owner: "Media",
		health: "Healthy",
	},
	{
		name: "web-02",
		kind: "Gateway",
		region: "Frankfurt",
		owner: "Web",
		health: "Healthy",
	},
];
export default function InfrastructureInventory({
	data = sample,
	...feed
}: FeedProps & { data?: Resource[] }) {
	const [query, search] = useState("");
	const [issues, filter] = useState(false);
	const small = useNarrow();
	const rows = data.filter(
		(row) =>
			(!issues || row.health !== "Healthy") &&
			[row.name, row.kind, row.owner, row.region].some((text) =>
				text.toLowerCase().includes(query.trim().toLowerCase()),
			),
	);
	return (
		<Operations
			{...feed}
			title="Infrastructure inventory"
			sample={data === sample && "Sample resources"}
			state={feed.state ?? (!data.length ? "empty" : undefined)}
			empty="No resources registered."
		>
			<div className="cb-ops-row cb-inventory" data-density="comfortable">
				<SearchInput
					aria-label="Filter resources"
					placeholder="Resource, region or owner…"
					value={query}
					onValueChange={search}
				/>
				<Switch checked={issues} onCheckedChange={filter}>
					Needs attention
				</Switch>
			</div>
			<DataGrid
				aria-label="Resources"
				className="cb-resources"
				data-density="spacious"
				rows={rows}
				getRowId={(row) => row.name}
				empty="No matching resources."
				columns={[
					{
						id: "name",
						header: "Resource",
						cell: (row) => (
							<div>
								<strong>{row.name}</strong>
								{small && (
									<span>
										{row.kind} · {row.region}
									</span>
								)}
							</div>
						),
					},
					...(small
						? []
						: [
								{ id: "kind", header: "Type", width: 132 },
								{ id: "region", header: "Region" },
								{ id: "owner", header: "Owner", width: 144 },
							]),
					{
						id: "health",
						header: "Health",
						width: small ? 124 : 152,
						cell: (row) => (
							<div>
								{row.health === "Healthy" ? (
									row.health
								) : (
									<Badge tone={row.health === "Offline" ? "error" : "warning"}>
										{row.health}
									</Badge>
								)}
								{small && <span>{row.owner}</span>}
							</div>
						),
					},
				]}
			/>
			<p className="cb-resource-count" role="status">
				{rows.length} of {data.length} resources
			</p>
		</Operations>
	);
}
