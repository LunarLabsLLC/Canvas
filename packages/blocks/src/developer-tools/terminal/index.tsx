"use client";

import { Button } from "@lunarlabs/canvas-ui/button";
import { Input } from "@lunarlabs/canvas-ui/input";
import { useState } from "react";
import { type FeedProps, Operations } from "../../application/operations";
import { useTask } from "../../application/task";
import { Log } from "../log";

const sample = {
	name: "studio / atlas",
	lines: [
		"$ pwd",
		"/studio/atlas",
		"",
		"$ ls",
		"assets  index.html  package.json  src",
		"",
		"$ cat src/title.html",
		"<h1>Atlas</h1>",
	],
};
export default function Terminal({
	data = sample,
	onCommand,
	...feed
}: FeedProps & {
	data?: typeof sample;
	onCommand?: (command: string) => Promise<string>;
}) {
	const [lines, setLines] = useState(data.lines);
	const task = useTask();
	const demo = data === sample && !onCommand;
	return (
		<Operations
			{...feed}
			title="Terminal"
			sample={demo && "Sample session · Echo only"}
			empty="No terminal session available."
		>
			<div className="cb-terminal">
				<Log name={data.name} lines={lines} />
				{(onCommand || demo) && (
					<form
						method="dialog"
						data-density="comfortable"
						onSubmit={(event) => {
							event.preventDefault();
							const form = event.currentTarget;
							const command = String(new FormData(form).get("command"));
							task.run(async () => {
								const output = onCommand ? await onCommand(command) : command;
								setLines([...lines, "", `$ ${command}`, ...output.split("\n")]);
								form.reset();
							}, "Output added.");
						}}
					>
						<span aria-hidden="true">$</span>
						<Input
							name="command"
							aria-label="Command"
							placeholder={demo ? "Enter text to echo…" : "Enter a command…"}
							autoComplete="off"
							required
							pattern=".*\S.*"
							spellCheck={false}
							readOnly={task.pending}
						/>
						<Button type="submit" loading={task.pending}>
							{demo ? "Echo" : "Run"}
						</Button>
					</form>
				)}
				{task.feedback}
			</div>
		</Operations>
	);
}
