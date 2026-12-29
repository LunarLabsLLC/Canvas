import { TreeView } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<TreeView
			aria-label="Files"
			defaultExpanded={new Set(["src", "routes"])}
			defaultSelection={new Set(["health"])}
			items={[
				{
					id: "src",
					label: "src",
					children: [
						{
							id: "routes",
							label: "routes",
							children: [
								{ id: "index", label: "index.ts" },
								{ id: "health", label: "health.ts" },
							],
						},
						{ id: "server", label: "server.ts", detail: "4.2 KB" },
					],
				},
				{ id: "package", label: "package.json", detail: "1.1 KB" },
				{ id: "env", label: ".env", detail: "Locked", disabled: true },
			]}
		/>
	);
}
