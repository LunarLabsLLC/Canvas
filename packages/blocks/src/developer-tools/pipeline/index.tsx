"use client";

import { Button } from "@lunarlabs/canvas-ui/button";
import { useState } from "react";
import { type FeedProps, Operations } from "../../application/operations";
import { PagedList, type RunState, RunStatus } from "../delivery";
import { Log } from "../log";

interface Job {
	name: string;
	state: RunState;
	lines: string[];
}
interface Run {
	ref: string;
	branch: string;
	state: RunState;
	jobs: Job[];
}
const sample: Run = {
	ref: "Web · Run 248",
	branch: "feat/project-search",
	state: "running",
	jobs: [
		{
			name: "Install",
			state: "succeeded",
			lines: ["$ bun install --frozen-lockfile", "Lockfile unchanged."],
		},
		{
			name: "Type check",
			state: "succeeded",
			lines: ["$ bun run typecheck", "No diagnostics."],
		},
		{
			name: "Browser tests",
			state: "failed",
			lines: [
				"$ bun run test:browser",
				"",
				"FAIL  projects / filter by name",
				"  Expected   Atlas",
				"  Received   All projects",
				"",
				"  at projects.spec.ts:42",
				"Process exited with code 1.",
			],
		},
		{
			name: "Build website",
			state: "running",
			lines: ["$ bun run build", "Collecting routes…", "Rendering pages…"],
		},
		{
			name: "Preview",
			state: "queued",
			lines: ["Waiting for the website build."],
		},
		{
			name: "Publish report",
			state: "cancelled",
			lines: ["Cancelled after the browser tests failed."],
		},
	],
};
export default function Pipeline({
	data = sample,
	...feed
}: FeedProps & { data?: Run }) {
	const [job, select] = useState("");
	const active =
		data.jobs.find((item) => item.name === job) ??
		data.jobs.find((item) => item.state === "failed") ??
		data.jobs[0];
	return (
		<Operations
			className="cb-delivery"
			{...feed}
			title="CI/CD pipeline"
			sample={data === sample && "Sample run"}
			empty="No jobs in this run."
			state={feed.state ?? (!active ? "empty" : undefined)}
		>
			<div className="cb-ops-row">
				<div className="cb-actions">
					<h2>{data.ref}</h2>
					<code>{data.branch}</code>
				</div>
				<RunStatus state={data.state} />
			</div>
			<div className="cb-pipeline">
				<div>
					<PagedList rows={data.jobs}>
						{(jobs) => (
							<ol aria-label="Jobs">
								{jobs.map((job) => (
									<li key={job.name}>
										<Button
											variant="ghost"
											aria-pressed={job === active}
											onClick={() => select(job.name)}
										>
											{job.name}
											<RunStatus state={job.state} />
										</Button>
									</li>
								))}
							</ol>
						)}
					</PagedList>
				</div>
				{active && (
					<section aria-label="Job output">
						<Log key={active.name} lines={active.lines} name={active.name} />
					</section>
				)}
			</div>
		</Operations>
	);
}
