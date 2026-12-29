"use client";

import { Badge } from "@lunarlabs/canvas-ui/badge";
import { Button } from "@lunarlabs/canvas-ui/button";
import { Table } from "@lunarlabs/canvas-ui/table";
import { useState } from "react";
import { type FeedProps, Operations } from "../operations";

const sample = {
	issue: {
		id: "INC-042",
		severity: "SEV 2",
		title: "Image processing delayed",
		since: "14:06",
		impact: "Uploads complete, but customers are waiting for previews.",
	},
	services: [
		{ name: "Image workers", impaired: true, latency: 1820 },
		{ name: "Upload API", impaired: true, latency: 482 },
		{ name: "Object storage", impaired: false, latency: 64 },
		{ name: "Edge cache", impaired: false, latency: 28 },
	],
	pools: [
		{ name: "Image workers", used: 23, total: 24 },
		{ name: "Upload API", used: 9, total: 16 },
		{ name: "Edge cache", used: 5, total: 16 },
	],
};

export default function OperationsDashboard({
	data = sample,
	onAcknowledge,
	...feed
}: FeedProps & { data?: typeof sample; onAcknowledge?: (id: string) => void }) {
	const [affected, setAffected] = useState(false);
	const [acknowledged, setAcknowledged] = useState("");
	const { issue, services, pools } = data;
	const impacted = services.filter((service) => service.impaired);
	return (
		<Operations
			title="Operations"
			sample={data === sample}
			empty="No services are linked to this environment."
			{...feed}
		>
			<div className="cb-triage">
				<div>
					<div className="cb-impact">
						<Badge tone="error">{issue.severity}</Badge>
						<strong>{issue.id}</strong>
						<span>Since {issue.since}</span>
					</div>
					<h2>{issue.title}</h2>
					<p>{issue.impact}</p>
				</div>
				<div aria-live="polite">
					{acknowledged === issue.id ? (
						<Badge tone="info">Acknowledged</Badge>
					) : (
						<Button
							onClick={() => {
								onAcknowledge?.(issue.id);
								setAcknowledged(issue.id);
							}}
						>
							Acknowledge
						</Button>
					)}
				</div>
			</div>
			<div className="cb-dashboard">
				<section>
					<div className="cb-ops-row">
						<h2>Service health</h2>
						<Button
							size="sm"
							variant="secondary"
							aria-pressed={affected}
							onClick={() => setAffected(!affected)}
						>
							Affected only ({impacted.length})
						</Button>
					</div>
					<Table
						aria-label="Service health"
						rows={affected ? impacted : services}
						getRowId={(row) => row.name}
						empty="No affected services"
						columns={[
							{ id: "name", header: "Service" },
							{
								id: "state",
								header: "Status",
								cell: (row) => (
									<span className="cb-status" data-impaired={row.impaired}>
										{row.impaired ? "Degraded" : "Healthy"}
									</span>
								),
							},
							{
								id: "latency",
								header: "p95",
								align: "end",
								cell: (row) => `${row.latency} ms`,
								sortable: (a, b) => a.latency - b.latency,
							},
						]}
					/>
				</section>
				<section>
					<div className="cb-ops-row">
						<h2>Capacity</h2>
						<p>Busy instances</p>
					</div>
					<dl>
						{pools.map(({ name, used, total }) => (
							<div key={name}>
								<dt>{name}</dt>
								<dd>
									{used} of {total}
									<meter
										aria-label={name}
										max={total}
										value={used}
										high={total * 0.9}
										optimum={0}
									/>
								</dd>
							</div>
						))}
					</dl>
				</section>
			</div>
		</Operations>
	);
}
