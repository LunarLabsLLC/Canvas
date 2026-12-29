import { Tabs, TabsList, TabsPanel, TabsTab } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Tabs defaultValue="general" orientation="vertical" activation="manual">
			<TabsList aria-label="Settings">
				<TabsTab value="general">General</TabsTab>
				<TabsTab value="members">Members</TabsTab>
			</TabsList>
			<TabsPanel value="general">Name, address and time zone.</TabsPanel>
			<TabsPanel value="members">Invite people and set roles.</TabsPanel>
		</Tabs>
	);
}
