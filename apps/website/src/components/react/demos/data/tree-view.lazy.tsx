import { type TreeItem, TreeView } from "@lunarlabs/canvas-ui";

const buckets: TreeItem[] = [
	{ id: "assets", label: "fra-assets", branch: true },
	{ id: "backups", label: "iad-backups", branch: true },
];

async function loadChildren({ id }: TreeItem): Promise<TreeItem[]> {
	await new Promise((resolve) => setTimeout(resolve, 800));
	if (id === "backups") throw new Error("Bucket unavailable");
	return ["2026-12-28", "2026-12-29"].map((day) => ({
		id: `${id}/${day}`,
		label: day,
	}));
}

export default function Demo() {
	return (
		<TreeView
			aria-label="Buckets"
			items={buckets}
			loadChildren={loadChildren}
		/>
	);
}
