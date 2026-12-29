"use client";

import { Badge } from "@lunarlabs/canvas-ui/badge";
import { Checkbox } from "@lunarlabs/canvas-ui/checkbox";
import { Timeline, type TimelineItem } from "@lunarlabs/canvas-ui/timeline";
import { useState } from "react";
import { type FeedProps, Operations } from "../operations";

const sample = {
	id: "INC-042",
	severity: "SEV 2",
	state: "Investigating",
	title: "Image processing delayed",
	impact:
		"Customers can upload images. Preview generation is delayed in London.",
	service: "Image workers",
	team: "Media platform",
	checks: [
		"Verify the queue is draining",
		"Check preview latency in London",
		"Post a customer update",
	],
	events: [
		{
			id: "detected",
			time: "2026-06-08T14:06Z",
			title: "Alert triggered",
			description: "Worker usage passed the capacity threshold.",
			status: "error",
		},
		{
			id: "impact",
			time: "2026-06-08T14:09Z",
			title: "Impact confirmed",
			description: "Upload requests are succeeding. New previews are delayed.",
			status: "warning",
		},
		{
			id: "mitigation",
			time: "2026-06-08T14:14Z",
			title: "Overflow routing enabled",
			description: "New jobs are also running in Paris.",
			status: "info",
		},
	] satisfies TimelineItem[],
};

export default function IncidentRoom({
	data = sample,
	onCheck,
	...feed
}: FeedProps & {
	data?: Omit<typeof sample, "events"> & { events: TimelineItem[] };
	onCheck?: (task: string, done: boolean) => void;
}) {
	const [done, setDone] = useState<string[]>([]);
	const completed = data.checks.filter((task) => done.includes(task)).length;
	return (
		<Operations
			title={data.id}
			sample={data === sample}
			empty="No active incidents."
			{...feed}
		>
			<div className="cb-incident">
				<div>
					<div className="cb-impact">
						<Badge tone="error">{data.severity}</Badge>
						<strong>{data.state}</strong>
					</div>
					<h2>{data.title}</h2>
					<p>{data.impact}</p>
					<dl>
						<div>
							<dt>Service</dt>
							<dd>{data.service}</dd>
						</div>
						<div>
							<dt>Owner</dt>
							<dd>{data.team}</dd>
						</div>
					</dl>
					<div className="cb-ops-row">
						<h3>Recovery checks</h3>
						<output>
							{completed} of {data.checks.length} complete
						</output>
					</div>
					<ul>
						{data.checks.map((task) => (
							<li key={task}>
								<Checkbox
									checked={done.includes(task)}
									onCheckedChange={(checked) => {
										setDone((current) =>
											checked
												? [...current, task]
												: current.filter((item) => item !== task),
										);
										onCheck?.(task, checked === true);
									}}
								>
									{task}
								</Checkbox>
							</li>
						))}
					</ul>
				</div>
				<section>
					<h2>Timeline</h2>
					<Timeline
						items={data.events}
						locale="en-GB"
						timeZone="UTC"
						timeFormat={{ hour: "2-digit", minute: "2-digit" }}
					/>
				</section>
			</div>
		</Operations>
	);
}
