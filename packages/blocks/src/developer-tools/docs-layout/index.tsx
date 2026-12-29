"use client";

import { CodeBlock } from "@lunarlabs/canvas-ui/code-block";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@lunarlabs/canvas-ui/tabs";
import {
	type FeedProps,
	Operations,
	useNarrow,
} from "../../application/operations";

const sample = {
	title: "Projects API",
	topics: [
		{
			title: "List projects",
			description:
				"Return projects visible to the current workspace. Use the cursor from the previous response to read the next page.",
			request: "GET /v1/projects?limit=10",
			response:
				'{\n  "items": [\n    { "id": "atlas", "name": "Atlas" },\n    { "id": "press", "name": "Press room" }\n  ],\n  "cursor": null\n}',
		},
		{
			title: "Get project",
			description:
				"Look up a project by its ID. The result includes its visibility and display name.",
			request: "GET /v1/projects/atlas",
			response:
				'{\n  "id": "atlas",\n  "name": "Atlas",\n  "visibility": "private"\n}',
		},
		{
			title: "Create project",
			description:
				"Choose a name unique to this workspace. New projects start out private.",
			request: 'POST /v1/projects\n\n{ "name": "Field guide" }',
			response:
				'{\n  "id": "field-guide",\n  "name": "Field guide",\n  "visibility": "private"\n}',
		},
	],
};
export default function DocsLayout({
	data = sample,
	...feed
}: FeedProps & { data?: typeof sample }) {
	const small = useNarrow();
	return (
		<Operations
			{...feed}
			title={data.title}
			sample={data === sample && "Sample documentation"}
			state={feed.state ?? (!data.topics.length ? "empty" : undefined)}
			empty="No topics available."
		>
			<Tabs
				className="cb-guide"
				orientation={small ? "horizontal" : "vertical"}
				defaultValue={data.topics[0]?.title}
			>
				<TabsList aria-label="Topics">
					{data.topics.map((topic) => (
						<TabsTab value={topic.title} key={topic.title}>
							{topic.title}
						</TabsTab>
					))}
				</TabsList>
				{data.topics.map((topic) => (
					<TabsPanel key={topic.title} value={topic.title}>
						<article>
							<h2>{topic.title}</h2>
							<p>{topic.description}</p>
							<CodeBlock filename="Request" code={topic.request} defaultWrap />
							<CodeBlock
								filename="Response"
								code={topic.response}
								defaultWrap
							/>
						</article>
					</TabsPanel>
				))}
			</Tabs>
		</Operations>
	);
}
