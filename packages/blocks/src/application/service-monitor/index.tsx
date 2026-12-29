"use client";

import { Badge } from "@lunarlabs/canvas-ui/badge";
import { DataGrid } from "@lunarlabs/canvas-ui/data-grid";
import { SearchInput } from "@lunarlabs/canvas-ui/search-input";
import { Table } from "@lunarlabs/canvas-ui/table";
import { useState, useSyncExternalStore } from "react";
import { type FeedProps, Operations } from "../operations";

const sample = {
	services: [
		{
			name: "Image workers",
			state: "Degraded",
			latency: 1820,
			region: "London",
		},
		{ name: "Upload API", state: "Degraded", latency: 482, region: "London" },
		{ name: "Image workers", state: "Healthy", latency: 154, region: "Paris" },
		{ name: "Upload API", state: "Healthy", latency: 86, region: "Paris" },
		{ name: "Edge cache", state: "Healthy", latency: 28, region: "London" },
	],
	pools: [
		{
			name: "London",
			values: [42, 40, 44, 57, 55, 64, 76, 87, 94, 98, 96, 96],
		},
		{ name: "Paris", values: [38, 35, 42, 47, 51, 50, 58, 62, 58, 61, 59, 61] },
	],
	times: [
		"13:20",
		"13:25",
		"13:30",
		"13:35",
		"13:40",
		"13:45",
		"13:50",
		"13:55",
		"14:00",
		"14:05",
		"14:10",
		"14:15",
	],
	threshold: 90,
};

function CapacityTrend({
	values,
	times,
	threshold,
}: {
	values: number[];
	times: string[];
	threshold: number;
}) {
	const last = values.at(-1);
	if (last === undefined) return <p>No readings for this region.</p>;
	const points = values
		.map(
			(value, i) =>
				`${(i * 480) / Math.max(1, values.length - 1)},${100 - value}`,
		)
		.join(" ");
	const rows = values.map((value, index) => ({
		time: times[index] ?? String(index),
		usage: `${value}%`,
	}));
	return (
		<figure>
			<figcaption>
				<strong>{last}%</strong> busy <span>Threshold {threshold}%</span>
			</figcaption>
			<svg
				viewBox="0 0 480 100"
				preserveAspectRatio="none"
				role="img"
				aria-label={`Worker usage from ${values[0]}% to ${last}%, peaking at ${Math.max(...values)}%.`}
			>
				<path
					d="M0 0H480M0 50H480M0 100H480"
					stroke="var(--cb-line)"
					fill="none"
				/>
				<line
					x1="0"
					x2="480"
					y1={100 - threshold}
					y2={100 - threshold}
					stroke="var(--cv-color-warning-fg)"
					strokeDasharray="6 4"
				/>
				<polyline
					points={points}
					stroke="var(--cb-accent)"
					strokeWidth="3"
					vectorEffect="non-scaling-stroke"
					strokeLinejoin="round"
					fill="none"
				/>
			</svg>
			<div>
				<span>{times[0]}</span>
				<span>{times.at(-1)}</span>
			</div>
			<details>
				<summary>All readings</summary>
				<Table
					aria-label="Worker usage"
					rows={rows}
					getRowId={(row) => row.time}
					columns={[
						{ id: "time", header: "Time (UTC)" },
						{ id: "usage", header: "Busy", align: "end" },
					]}
				/>
			</details>
		</figure>
	);
}

const narrow = "(max-width: 580px)";
function observeWidth(listener: () => void) {
	const media = matchMedia(narrow);
	media.addEventListener("change", listener);
	return () => media.removeEventListener("change", listener);
}

export default function ServiceMonitor({
	data = sample,
	...feed
}: FeedProps & { data?: typeof sample }) {
	const small = useSyncExternalStore(
		observeWidth,
		() => matchMedia(narrow).matches,
		() => false,
	);
	const [query, setQuery] = useState("");
	const [region, setRegion] = useState("");
	const pool = data.pools.find((item) => item.name === region) ?? data.pools[0];
	const visible = data.services.filter((row) =>
		[row.name, row.region, row.state].some((value) =>
			value.toLowerCase().includes(query.trim().toLowerCase()),
		),
	);
	const impaired = data.services.filter((row) => row.state !== "Healthy");
	return (
		<Operations
			title="Service monitor"
			sample={data === sample}
			empty="No services reported in this window."
			{...feed}
		>
			<div className="cb-monitor">
				<section>
					<div className="cb-ops-row">
						<h2>Service health</h2>
						<Badge tone={impaired.length ? "warning" : "success"}>
							{impaired.length} degraded
						</Badge>
					</div>
					<SearchInput
						aria-label="Filter services"
						placeholder="Filter by service, region or status…"
						value={query}
						onValueChange={setQuery}
					/>
					<DataGrid
						aria-label="Service health by region"
						rows={visible}
						getRowId={(row) => `${row.region}/${row.name}`}
						empty="No services match this filter."
						columns={[
							{ id: "name", header: "Service", width: small ? 112 : undefined },
							{
								id: "state",
								header: "Status",
								width: small ? 88 : undefined,
								cell: (row) => (
									<span
										className="cb-status"
										data-impaired={row.state !== "Healthy"}
									>
										{row.state}
									</span>
								),
							},
							{ id: "region", header: "Region", width: small ? 76 : 120 },
							{
								id: "latency",
								header: "p95",
								width: small ? 72 : 104,
								align: "end",
								cell: (row) => `${row.latency} ms`,
							},
						]}
					/>
				</section>
				<section>
					<div className="cb-ops-row">
						<h2>Worker capacity</h2>
						{pool && (
							<select
								aria-label="Capacity region"
								value={pool.name}
								onChange={(event) => setRegion(event.target.value)}
							>
								{data.pools.map((item) => (
									<option key={item.name}>{item.name}</option>
								))}
							</select>
						)}
					</div>
					{pool ? (
						<CapacityTrend
							values={pool.values}
							times={data.times}
							threshold={data.threshold}
						/>
					) : (
						<p>No capacity readings.</p>
					)}
				</section>
			</div>
		</Operations>
	);
}
