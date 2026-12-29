import { TreeView } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<TreeView
			aria-label="Token scopes"
			selectionMode="checkbox"
			defaultExpanded={new Set(["deployments"])}
			defaultSelection={new Set(["read", "logs"])}
			items={[
				{
					id: "deployments",
					label: "Deployments",
					children: [
						{ id: "read", label: "Read" },
						{ id: "create", label: "Create" },
						{ id: "roll-back", label: "Roll back", disabled: true },
					],
				},
				{ id: "logs", label: "Logs" },
			]}
		/>
	);
}
