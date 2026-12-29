"use client";

import { Button } from "@lunarlabs/canvas-ui/button";
import { CodeBlock } from "@lunarlabs/canvas-ui/code-block";
import { SearchInput } from "@lunarlabs/canvas-ui/search-input";
import { Select } from "@lunarlabs/canvas-ui/select";
import { useState } from "react";
import { type FeedProps, Operations } from "../../application/operations";
import { PagedList } from "../delivery";

interface Package {
	name: string;
	description: string;
	versions: { version: string; notes: string; command: string }[];
}
const sample: Package[] = [
	{
		name: "@example/atlas",
		description: "Workspace search for the studio dashboard.",
		versions: [
			{
				version: "1.4.0",
				notes: "Search project titles and aliases together.",
				command: "npm install ./artifacts/atlas-1.4.0.tgz",
			},
			{
				version: "1.3.0",
				notes: "Sort results by the last edit.",
				command: "npm install ./artifacts/atlas-1.3.0.tgz",
			},
		],
	},
	{
		name: "@example/print",
		description: "Print layouts for the editorial team.",
		versions: [
			{
				version: "2.1.2",
				notes: "Keep captions on the page with their images.",
				command: "npm install ./artifacts/print-2.1.2.tgz",
			},
		],
	},
	{
		name: "@example/ink",
		description: "Color tools for the print preview.",
		versions: [
			{
				version: "3.0.1",
				notes: "Preserve the source color profile on export.",
				command: "npm install ./artifacts/ink-3.0.1.tgz",
			},
		],
	},
];
export default function PackageRegistry({
	data = sample,
	...feed
}: FeedProps & { data?: Package[] }) {
	const [query, search] = useState("");
	const [name, choose] = useState("");
	const [version, change] = useState<string | null>(null);
	const matches = data.filter((item) =>
		item.name.toLowerCase().includes(query.trim().toLowerCase()),
	);
	const active = matches.find((item) => item.name === name) ?? matches[0];
	const release =
		active?.versions.find((item) => item.version === version) ??
		active?.versions[0];
	return (
		<Operations
			className="cb-delivery"
			{...feed}
			title="Package registry"
			sample={data === sample && "Sample packages"}
			state={feed.state ?? (!data.length ? "empty" : undefined)}
			empty="No packages published."
		>
			<div className="cb-packages" data-density="comfortable">
				<div>
					<SearchInput
						aria-label="Find packages"
						placeholder="Find packages…"
						value={query}
						onValueChange={(value) => {
							search(value);
							choose("");
							change(null);
						}}
					/>
					<PagedList rows={matches} key={query}>
						{(entries) => (
							<ul>
								{entries.map((item) => (
									<li key={item.name}>
										<Button
											variant="ghost"
											aria-pressed={active === item}
											onClick={() => {
												choose(item.name);
												change(null);
											}}
										>
											{item.name}
										</Button>
									</li>
								))}
							</ul>
						)}
					</PagedList>
				</div>
				{active ? (
					<article>
						<div className="cb-ops-row">
							<h2>{active.name}</h2>
							{release && (
								<Select
									aria-label="Version"
									value={release.version}
									items={active.versions.map((item) => item.version)}
									onValueChange={change}
								/>
							)}
						</div>
						<p>{active.description}</p>
						{release ? (
							<>
								<CodeBlock
									code={release.command}
									filename="Install"
									defaultWrap
								/>
								<h3>Release notes</h3>
								<p>{release.notes}</p>
							</>
						) : (
							<p>No versions available.</p>
						)}
					</article>
				) : (
					<p role="status">No matching packages.</p>
				)}
			</div>
		</Operations>
	);
}
