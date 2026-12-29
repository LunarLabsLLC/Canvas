"use client";

import { CodeBlock } from "@lunarlabs/canvas-ui/code-block";
import { type FeedProps, Operations } from "../../application/operations";

const sample = {
	title: "Install the Canvas CLI",
	requirements:
		"Start in the Canvas repository with Bun and Node.js 22.13 or later.",
	build: "bun install --frozen-lockfile --ignore-scripts\nbun run build",
	commands: [
		{
			filename: "Install globally",
			code: "npm install -g ./packages/cli\ncanvas --help",
		},
		{
			filename: "Run directly",
			code: "node packages/cli/dist/canvas.js --help",
		},
	],
};
export default function CliInstall({
	data = sample,
	...feed
}: FeedProps & { data?: typeof sample }) {
	return (
		<Operations
			{...feed}
			title={data.title}
			sample={data === sample && "Example · Local checkout"}
			empty="No commands available."
			state={feed.state ?? (!data.commands.length ? "empty" : undefined)}
		>
			<ol className="cb-install">
				<li>
					<div>
						<h2>Build from source</h2>
						<p>{data.requirements}</p>
					</div>
					<CodeBlock filename="Repository root" code={data.build} defaultWrap />
				</li>
				<li>
					<div>
						<h2>Run the CLI</h2>
						<p>Check the help output for available commands.</p>
					</div>
					<CodeBlock
						files={data.commands}
						defaultWrap
						labels={{ files: "Installation method" }}
					/>
				</li>
			</ol>
		</Operations>
	);
}
