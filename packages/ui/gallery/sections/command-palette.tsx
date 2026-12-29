import { useState } from "react";
import {
	Button,
	type CommandItems,
	CommandPalette,
	CommandPaletteContent,
	CommandPaletteTrigger,
	Kbd,
	toast,
	useCommandShortcut,
} from "../../src/index.js";

const say = (title: string) => () => toast(title);

const commands: CommandItems = [
	{
		type: "group",
		label: "Deployments",
		items: [
			{
				id: "deploy",
				label: "Deploy to production",
				keywords: ["release", "ship"],
				shortcut: "mod+enter",
				onSelect: say("Deploying lagoon-web"),
			},
			{
				id: "rollback",
				label: "Roll back",
				keywords: ["undo", "revert"],
				onSelect: say("Rolled back"),
			},
			{
				id: "region",
				label: "Change region",
				placeholder: "Search regions",
				items: [
					{ id: "fra", label: "Frankfurt", onSelect: say("Now in Frankfurt") },
					{ id: "lon", label: "London", onSelect: say("Now in London") },
					{ id: "gru", label: "São Paulo", disabled: true },
				],
			},
		],
	},
	{
		type: "group",
		label: "Go to",
		items: [
			{ id: "logs", label: "Logs", shortcut: "mod+shift+l" },
			{ id: "variables", label: "Environment variables", keywords: ["env"] },
			{ id: "domains", label: "Domains", keywords: ["dns"] },
			{ id: "members", label: "Members", keywords: ["team", "people"] },
			{ id: "usage", label: "Usage and billing", disabled: true },
		],
	},
	{
		type: "group",
		label: "Project",
		items: [
			{ id: "rename", label: "Rename project" },
			{ id: "webhook", label: "Add webhook" },
			{ id: "token", label: "Create access token", keywords: ["api key"] },
		],
	},
];

export function Commands() {
	const [open, setOpen] = useState(false);
	useCommandShortcut(() => setOpen((shown) => !shown));
	return (
		<CommandPalette open={open} onOpenChange={setOpen}>
			<CommandPaletteTrigger render={<Button variant="secondary" />}>
				Search commands
				<Kbd>Ctrl K</Kbd>
			</CommandPaletteTrigger>
			<CommandPaletteContent items={commands} defaultRecent={["fra", "logs"]} />
		</CommandPalette>
	);
}
