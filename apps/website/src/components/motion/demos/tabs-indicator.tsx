import { tabsIndicator } from "@lunarlabs/canvas-motion";
import { useMotion } from "@lunarlabs/canvas-motion/react";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@lunarlabs/canvas-ui";
import { useRef } from "react";
export default function Demo({
	value: spring = "snappy",
}: {
	value?: "snappy" | "smooth" | "bouncy";
}) {
	const ref = useRef<HTMLDivElement>(null);
	useMotion(ref, (element) => tabsIndicator(element, { spring }));
	return (
		<Tabs defaultValue="design" className="motion-tabs">
			<TabsList ref={ref} aria-label="Project resources">
				<TabsTab value="design">Design</TabsTab>
				<TabsTab value="prototype">Prototype</TabsTab>
				<TabsTab value="assets">Assets</TabsTab>
			</TabsList>
			<TabsPanel value="design">Layout and type</TabsPanel>
			<TabsPanel value="prototype">Screen transitions</TabsPanel>
			<TabsPanel value="assets">Icons and colours</TabsPanel>
		</Tabs>
	);
}
