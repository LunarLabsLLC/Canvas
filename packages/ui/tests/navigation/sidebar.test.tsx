import { afterEach, expect, mock, spyOn, test } from "bun:test";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import {
	Sidebar,
	SidebarBody,
	SidebarGroup,
	SidebarHeader,
	SidebarItem,
	SidebarLabel,
	SidebarProvider,
	type SidebarProviderProps,
	SidebarSection,
	SidebarTrigger,
} from "../../src/navigation/sidebar";
import { expectAccessible } from "../support/axe";
import { gone } from "../support/gone";

const media = spyOn(window, "matchMedia");
const screenIs = (small: boolean) =>
	media.mockImplementation(
		() =>
			Object.assign(new EventTarget(), { matches: small }) as MediaQueryList,
	);
screenIs(false);
afterEach(() => screenIs(false));

const App = (props: SidebarProviderProps) => (
	<SidebarProvider {...props}>
		<Sidebar aria-label="Project">
			<SidebarHeader>
				<SidebarLabel>lagoon-web</SidebarLabel>
			</SidebarHeader>
			<SidebarBody>
				<SidebarGroup label="Build">
					<SidebarItem href="#overview" icon="O">
						Overview
					</SidebarItem>
					<SidebarSection label="Deployments" icon="D">
						<SidebarItem href="#production" current>
							Production
						</SidebarItem>
					</SidebarSection>
				</SidebarGroup>
			</SidebarBody>
		</Sidebar>
		<SidebarTrigger />
	</SidebarProvider>
);

const button = (name: string) => screen.getByRole("button", { name });

test("lists its links by group and announces the current page", async () => {
	render(<App />);
	const nav = screen.getByRole("navigation", { name: "Project" });
	const list = within(nav).getByRole("list", { name: "Build" });
	expect(
		within(list)
			.getAllByRole("link")
			.map((link) => link.textContent),
	).toEqual(["OOverview"]);
	const section = button("Deployments");
	expect(section.getAttribute("aria-expanded")).toBe("false");
	section.focus();
	await userEvent.keyboard("{Enter}");
	expect(section.getAttribute("aria-expanded")).toBe("true");
	expect(
		screen
			.getByRole("link", { name: "Production" })
			.getAttribute("aria-current"),
	).toBe("page");
	await expectAccessible();
});

test("collapses to icons that keep their names, and reports the change", async () => {
	const change = mock();
	render(<App onCollapsedChange={(collapsed) => change(collapsed)} />);
	const trigger = button("Sidebar");
	const nav = screen.getByRole("navigation", { name: "Project" });
	expect(trigger.getAttribute("aria-controls")).toBe(nav.id);
	expect(trigger.getAttribute("aria-expanded")).toBe("true");
	await userEvent.click(trigger);
	expect(change).toHaveBeenLastCalledWith(true);
	expect(trigger.getAttribute("aria-expanded")).toBe("false");
	expect(nav.dataset.collapsed).toBe("");
	trigger.blur();
	await userEvent.tab();
	expect(document.activeElement?.textContent).toBe("OOverview");
	expect(screen.getByRole("tooltip").textContent).toBe("Overview");
	await expectAccessible();
});

test("a collapsed section opens its items beside it", async () => {
	render(<App defaultCollapsed />);
	expect(button("Deployments").getAttribute("aria-expanded")).toBe("false");
	await userEvent.click(button("Deployments"));
	const flyout = await screen.findByRole("dialog", { name: "Deployments" });
	expect(document.activeElement?.textContent).toBe("Production");
	expect(within(flyout).queryByRole("tooltip")?.outerHTML).toBeUndefined();
	await expectAccessible();
	await userEvent.keyboard("{Escape}");
	expect(button("Deployments").getAttribute("aria-expanded")).toBe("false");
	expect(document.activeElement?.textContent).toBe("DDeployments");
});

test("a controlled sidebar waits for its owner", async () => {
	const change = mock();
	render(<App collapsed={false} onCollapsedChange={change} />);
	await userEvent.click(button("Sidebar"));
	expect(change).toHaveBeenCalledTimes(1);
	expect(button("Sidebar").getAttribute("aria-expanded")).toBe("true");
});

test("on a small screen it is a drawer that closes after a link", async () => {
	screenIs(true);
	render(<App defaultCollapsed />);
	expect(screen.queryByRole("navigation")).toBeNull();
	await userEvent.click(button("Sidebar"));
	const drawer = await screen.findByRole("dialog", { name: "Project" });
	const nav = within(drawer).getByRole("navigation", { name: "Project" });
	expect(nav.dataset.collapsed).toBeUndefined();
	await expectAccessible();
	await userEvent.click(within(drawer).getByRole("link", { name: "Overview" }));
	await gone("dialog");
	await waitFor(() => expect(document.activeElement).toBe(button("Sidebar")));
});

test("the server renders the full sidebar", () => {
	const html = renderToString(<App />);
	expect(html).toContain('href="#overview"');
	expect(html).toContain('href="#production"');
});
