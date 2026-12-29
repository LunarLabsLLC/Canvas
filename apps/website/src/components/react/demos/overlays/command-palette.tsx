import {
	Button,
	type CommandItems,
	CommandPalette,
	CommandPaletteContent,
	CommandPaletteTrigger,
	useCommandShortcut,
} from "@lunarlabs/canvas-ui";
import { useState } from "react";

const commands: CommandItems = [
	{
		type: "group",
		label: "Pages",
		items: [
			{ id: "new", label: "New page", shortcut: "mod+shift+n" },
			{ id: "publish", label: "Publish", keywords: ["release", "go live"] },
			{
				id: "move",
				label: "Move to",
				placeholder: "Search folders",
				items: [
					{ id: "drafts", label: "Drafts" },
					{ id: "archive", label: "Archive" },
				],
			},
		],
	},
	{
		type: "group",
		label: "Go to",
		items: [
			{ id: "members", label: "Members", keywords: ["team", "people"] },
			{ id: "billing", label: "Billing", disabled: true },
		],
	},
];

export default function Demo() {
	const [open, setOpen] = useState(false);
	useCommandShortcut(() => setOpen(true), "mod+j");
	return (
		<CommandPalette open={open} onOpenChange={setOpen}>
			<CommandPaletteTrigger render={<Button variant="secondary" />}>
				Search commands
			</CommandPaletteTrigger>
			<CommandPaletteContent items={commands} defaultRecent={["publish"]} />
		</CommandPalette>
	);
}
