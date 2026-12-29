"use client";

import { CodeBlock } from "@lunarlabs/canvas-ui/code-block";
import { type FeedProps, Operations } from "../../application/operations";

const sample = {
	title: "Install the Canvas CLI",
	requirements: "You need Node.js 22.13 or later.",
	check: "node --version",
	commands: [
		{
			filename: "Install globally",
			code: "npm install -g @lunarlabs/canvas\ncanvas --help",
		},
		{
			filename: "Run directly",
			code: "npx @lunarlabs/canvas --help",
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
			sample={data === sample && "Example · npm"}
			empty="No commands available."
			state={feed.state ?? (!data.commands.length ? "empty" : undefined)}
		>
			<ol className="cb-install">
				<li>
					<div>
						<h2>Check Node.js</h2>
						<p>{data.requirements}</p>
					</div>
					<CodeBlock filename="Terminal" code={data.check} defaultWrap />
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
