import { expect, mock, test } from "bun:test";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import {
	NavigationMenu,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuPanel,
	type NavigationMenuProps,
	NavigationMenuTrigger,
} from "../../src/navigation/navigation-menu";
import { expectAccessible } from "../support/axe";

const Site = (props: NavigationMenuProps) => (
	<>
		<NavigationMenu {...props}>
			<NavigationMenuItem value="platform">
				<NavigationMenuTrigger>Platform</NavigationMenuTrigger>
				<NavigationMenuPanel>
					<NavigationMenuLink href="#deploy" description="Ship every push.">
						Deployments
					</NavigationMenuLink>
					<NavigationMenuLink href="#logs">Logs</NavigationMenuLink>
				</NavigationMenuPanel>
			</NavigationMenuItem>
			<NavigationMenuItem value="developers">
				<NavigationMenuTrigger>Developers</NavigationMenuTrigger>
				<NavigationMenuPanel>
					<NavigationMenuLink href="#api" current>
						API
					</NavigationMenuLink>
				</NavigationMenuPanel>
			</NavigationMenuItem>
			<NavigationMenuItem>
				<NavigationMenuLink href="#pricing">Pricing</NavigationMenuLink>
			</NavigationMenuItem>
		</NavigationMenu>
		<button type="button">After</button>
	</>
);

const trigger = (name: string) => screen.getByRole("button", { name });
const expanded = () =>
	screen
		.getAllByRole("button", { expanded: true })
		.map((button) => button.textContent);
const focused = () => document.activeElement?.textContent;

test("one panel is open at a time, and focus stays on its button", async () => {
	render(<Site />);
	expect(screen.getByRole("navigation", { name: "Main" })).toBeTruthy();
	expect(screen.queryByRole("menu")).toBeNull();
	await userEvent.click(trigger("Platform"));
	expect(expanded()).toEqual(["Platform"]);
	expect(focused()).toBe("Platform");
	const panel = document.getElementById(
		trigger("Platform").getAttribute("aria-controls") ?? "",
	);
	expect(panel?.textContent).toContain("Deployments");
	await expectAccessible();
	await userEvent.click(trigger("Developers"));
	expect(expanded()).toEqual(["Developers"]);
	expect(
		screen.getByRole("link", { name: "API" }).getAttribute("aria-current"),
	).toBe("page");
	await userEvent.click(trigger("Developers"));
	expect(screen.queryAllByRole("button", { expanded: true })).toEqual([]);
});

test("Tab walks into an open panel and closes it on the way out", async () => {
	render(<Site />);
	await userEvent.tab();
	await userEvent.keyboard("{Enter}{Tab}");
	expect(focused()).toBe("DeploymentsShip every push.");
	await userEvent.keyboard("{Tab}{Tab}");
	expect(focused()).toBe("Developers");
	expect(screen.queryAllByRole("button", { expanded: true })).toEqual([]);
});

test("arrows move along the bar and through an open panel, without wrapping", async () => {
	render(<Site />);
	await userEvent.tab();
	await userEvent.keyboard("{ArrowLeft}");
	expect(focused()).toBe("Platform");
	await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");
	expect(focused()).toBe("Pricing");
	await userEvent.keyboard("{Home}{ArrowDown}");
	expect(focused()).toBe("Platform");
	await userEvent.keyboard(" {ArrowDown}{ArrowDown}{ArrowDown}");
	expect(focused()).toBe("Logs");
	await userEvent.keyboard("{ArrowRight}");
	expect(focused()).toBe("Logs");
	await userEvent.keyboard("{Home}");
	expect(focused()).toBe("DeploymentsShip every push.");
	await userEvent.keyboard("{Escape}");
	expect(focused()).toBe("Platform");
	expect(screen.queryAllByRole("button", { expanded: true })).toEqual([]);
});

test("left and right swap in a right to left page", async () => {
	document.documentElement.style.direction = "rtl";
	render(<Site />);
	await userEvent.tab();
	await userEvent.keyboard("{ArrowLeft}");
	expect(focused()).toBe("Developers");
	document.documentElement.style.direction = "";
});

test("a pressed link closes the panel unless it opens elsewhere", async () => {
	const change = mock();
	render(<Site defaultValue="platform" onValueChange={change} />);
	const link = screen.getByRole("link", { name: "Logs" });
	fireEvent.click(link, { ctrlKey: true });
	expect(expanded()).toEqual(["Platform"]);
	await userEvent.click(link);
	expect(screen.queryAllByRole("button", { expanded: true })).toEqual([]);
	expect(change.mock.calls.map(([to, { reason }]) => [to, reason])).toEqual([
		[null, "item-press"],
	]);
	await waitFor(() => expect(focused()).toBe("Platform"));
});

test("a controlled value decides, and an outside press asks to close", async () => {
	const change = mock();
	render(<Site value="platform" onValueChange={change} />);
	await userEvent.click(document.body);
	expect(change.mock.calls[0]?.[0]).toBeNull();
	expect(change.mock.calls[0]?.[1].reason).toBe("outside-press");
	expect(expanded()).toEqual(["Platform"]);
});

test("links in closed panels are in the server HTML", () => {
	expect(renderToString(<Site />)).toContain('href="#logs"');
});
