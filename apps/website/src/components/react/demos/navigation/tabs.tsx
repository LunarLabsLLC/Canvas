import { Tabs, TabsList, TabsPanel, TabsTab } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Tabs defaultValue="overview">
			<TabsList aria-label="Project">
				<TabsTab value="overview">Overview</TabsTab>
				<TabsTab value="activity">Activity</TabsTab>
				<TabsTab value="billing" disabled>
					Billing
				</TabsTab>
			</TabsList>
			<TabsPanel value="overview">Three pages are ready to publish.</TabsPanel>
			<TabsPanel value="activity">No changes since Monday.</TabsPanel>
		</Tabs>
	);
}
