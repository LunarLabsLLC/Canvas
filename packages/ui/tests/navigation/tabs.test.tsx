import { expect, mock, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
	Tabs,
	TabsList,
	TabsPanel,
	type TabsProps,
	TabsTab,
} from "../../src/navigation/tabs";
import { expectAccessible } from "../support/axe";

const Project = (props: TabsProps) => (
	<Tabs defaultValue="overview" {...props}>
		<TabsList aria-label="Project">
			<TabsTab value="overview">Overview</TabsTab>
			<TabsTab value="billing" disabled>
				Billing
			</TabsTab>
			<TabsTab value="logs">Logs</TabsTab>
		</TabsList>
		<TabsPanel value="overview">Three regions</TabsPanel>
		<TabsPanel value="billing">Invoices</TabsPanel>
		<TabsPanel value="logs">Latest lines</TabsPanel>
	</Tabs>
);

const selected = () =>
	screen
		.getAllByRole("tab")
		.filter((tab) => tab.getAttribute("aria-selected") === "true")
		.map((tab) => tab.textContent);

test("arrows reach every tab, and a disabled one never opens", async () => {
	const change = mock();
	render(<Project onValueChange={(value) => change(value)} />);
	expect(selected()).toEqual(["Overview"]);
	await userEvent.tab();
	await userEvent.keyboard("{ArrowRight}{Enter}");
	expect(document.activeElement?.textContent).toBe("Billing");
	expect(document.activeElement?.getAttribute("aria-disabled")).toBe("true");
	expect(selected()).toEqual(["Overview"]);
	await userEvent.keyboard("{ArrowRight}{Enter}");
	expect(selected()).toEqual(["Logs"]);
	expect(screen.getByRole("tabpanel", { name: "Logs" }).textContent).toBe(
		"Latest lines",
	);
	expect(change).toHaveBeenLastCalledWith("logs");
	await userEvent.keyboard("{ArrowRight}");
	expect(document.activeElement?.textContent).toBe("Overview");
	await userEvent.keyboard("{End}");
	expect(document.activeElement?.textContent).toBe("Logs");
	await expectAccessible();
});

test("left and right swap in a right to left page", async () => {
	document.documentElement.style.direction = "rtl";
	render(<Project />);
	await userEvent.tab();
	await userEvent.keyboard("{ArrowLeft}{ArrowLeft}{Enter}");
	expect(selected()).toEqual(["Logs"]);
	await userEvent.keyboard("{ArrowRight}");
	expect(document.activeElement?.textContent).toBe("Billing");
	document.documentElement.style.direction = "";
});

test("vertical tabs move with up and down", async () => {
	render(<Project orientation="vertical" />);
	expect(screen.getByRole("tablist").getAttribute("aria-orientation")).toBe(
		"vertical",
	);
	await userEvent.tab();
	await userEvent.keyboard("{ArrowDown}{ArrowDown}");
	expect(document.activeElement?.textContent).toBe("Logs");
});

test("controlled tabs follow their value", async () => {
	render(<Project value="overview" onValueChange={() => {}} />);
	await userEvent.click(screen.getByRole("tab", { name: "Logs" }));
	expect(selected()).toEqual(["Overview"]);
});
