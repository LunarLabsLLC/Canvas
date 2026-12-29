import { useState } from "react";
import {
	Badge,
	Grid,
	Stack,
	Text,
	type TreeItem,
	TreeView,
} from "../../src/index.js";

const Folder = () => (
	<svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
		<path
			d="M2 4.5V12a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V6.5a1 1 0 0 0-1-1H8L6.25 3.5H3a1 1 0 0 0-1 1Z"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinejoin="round"
		/>
	</svg>
);

const folder = (id: string, children: TreeItem[], detail?: string) => ({
	id,
	label: id.split("/").pop() ?? id,
	icon: <Folder />,
	detail,
	children,
});
const file = (id: string, detail?: TreeItem["detail"]) => ({
	id,
	label: id.split("/").pop() ?? id,
	detail,
});

const files: TreeItem[] = [
	folder("src", [
		folder("src/routes", [
			file("src/routes/index.ts", <Badge tone="success">New</Badge>),
			file("src/routes/deployments.ts"),
			file("src/routes/health-and-readiness-checks.ts"),
		]),
		folder("src/lib", [file("src/lib/cache.ts"), file("src/lib/clock.ts")]),
		file("src/server.ts", "4.2 KB"),
	]),
	folder("tests", [file("tests/server.test.ts")]),
	file("package.json", "1.1 KB"),
	{ ...file(".env"), disabled: true, detail: "Locked" },
];

const scopes: TreeItem[] = [
	{
		id: "deployments",
		label: "Deployments",
		children: [
			{ id: "deployments:read", label: "Read" },
			{ id: "deployments:create", label: "Create" },
			{ id: "deployments:roll-back", label: "Roll back" },
		],
	},
	{
		id: "secrets",
		label: "Secrets",
		children: [
			{ id: "secrets:read", label: "Read names" },
			{ id: "secrets:reveal", label: "Reveal values", disabled: true },
		],
	},
	{ id: "logs", label: "Logs" },
];

const buckets: TreeItem[] = [
	{ id: "fra", label: "fra-assets", branch: true, detail: "Frankfurt" },
	{ id: "iad", label: "iad-backups", branch: true, detail: "Ashburn" },
];

const loadChildren = async ({ id }: TreeItem) => {
	await new Promise((done) => setTimeout(done, 700));
	if (id === "iad") throw new Error("Bucket unavailable");
	return ["2026-12-27", "2026-12-28", "2026-12-29"].map((day) => ({
		id: `${id}/${day}`,
		label: day,
		branch: !id.includes("/"),
	}));
};

const Pane = ({
	name,
	children,
}: {
	name: string;
	children: React.ReactNode;
}) => (
	<Stack gap={2}>
		<Text size="xs" tone="secondary" weight="medium">
			{name}
		</Text>
		{children}
	</Stack>
);

export function Trees() {
	const [opened, setOpened] = useState("");
	return (
		<Grid columns={2} gap={8}>
			<Pane name="Files">
				<TreeView
					aria-label="Files"
					items={files}
					defaultExpanded={new Set(["src", "src/routes"])}
					defaultSelection={new Set(["src/routes/deployments.ts"])}
					onAction={({ label }) => setOpened(label)}
				/>
				{opened && <Text size="xs">Opened {opened}</Text>}
			</Pane>
			<Pane name="Token scopes">
				<TreeView
					aria-label="Token scopes"
					items={scopes}
					selectionMode="checkbox"
					defaultExpanded={new Set(["deployments", "secrets"])}
					defaultSelection={new Set(["deployments:read", "logs"])}
				/>
			</Pane>
			<Pane name="Several files">
				<TreeView
					aria-label="Several files"
					items={files}
					selectionMode="multiple"
					defaultExpanded={new Set(["src"])}
					defaultSelection={new Set(["src/lib", "src/server.ts"])}
				/>
			</Pane>
			<Pane name="Buckets, loaded on demand">
				<TreeView
					aria-label="Buckets"
					items={buckets}
					loadChildren={loadChildren}
					defaultExpanded={new Set(["fra"])}
				/>
			</Pane>
		</Grid>
	);
}
