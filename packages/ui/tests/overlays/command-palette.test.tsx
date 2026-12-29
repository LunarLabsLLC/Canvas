import { expect, mock, test } from "bun:test";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import {
	type CommandItems,
	CommandPalette,
	CommandPaletteContent,
	type CommandPaletteContentProps,
	CommandPaletteTrigger,
	useCommandShortcut,
} from "../../src/overlays/command-palette";
import { expectAccessible } from "../support/axe";
import { gone } from "../support/gone";

const pick = mock();

const items: CommandItems = [
	{ id: "deploy", label: "Deploy", shortcut: "mod+d", onSelect: pick },
	{ id: "billing", label: "Billing", disabled: true, onSelect: pick },
	{
		type: "group",
		label: "Go to",
		items: [
			{ id: "logs", label: "Logs" },
			{ id: "variables", label: "Variables", keywords: ["env"] },
		],
	},
	{
		id: "region",
		label: "Change region",
		placeholder: "Search regions",
		items: [
			{ id: "fra", label: "Frankfurt" },
			{ id: "lon", label: "London" },
		],
	},
];

const Palette = (props: Partial<CommandPaletteContentProps>) => (
	<CommandPalette>
		<CommandPaletteTrigger>Commands</CommandPaletteTrigger>
		<CommandPaletteContent items={items} {...props} />
	</CommandPalette>
);

function Page({ run }: { run(): void }) {
	const [shown, setShown] = useState(false);
	useCommandShortcut(() => {
		run();
		setShown(true);
	});
	return (
		<CommandPalette open={shown} onOpenChange={setShown}>
			<CommandPaletteContent items={items} />
		</CommandPalette>
	);
}

const open = async () => {
	await userEvent.click(screen.getByRole("button", { name: "Commands" }));
	await screen.findByRole("dialog", { name: "Command palette" });
	await waitFor(() => expect(document.activeElement).toBe(field()));
};
const field = () => screen.getByRole("combobox");
const active = () =>
	document.getElementById(field().getAttribute("aria-activedescendant") ?? "");
const labels = () =>
	screen
		.queryAllByRole("option")
		.map((option) => option.querySelector(".cv-menu-item-text")?.textContent);

test("keeps focus in the field while arrows move over enabled commands", async () => {
	render(<Palette />);
	await open();
	expect(field().getAttribute("aria-expanded")).toBe("true");
	expect(field().getAttribute("aria-controls")).toBe(
		screen.getByRole("listbox").id,
	);
	expect(screen.getByRole("group", { name: "Go to" })).toBeTruthy();
	expect(active()?.getAttribute("aria-keyshortcuts")).toBe("Control+D");
	expect(active()?.textContent).toBe("DeployCtrl+D");
	await expectAccessible();
	await userEvent.keyboard("{ArrowDown}");
	expect(active()?.textContent).toBe("Logs");
	expect(active()?.getAttribute("aria-selected")).toBe("true");
	await userEvent.keyboard("{ArrowUp}{ArrowUp}");
	expect(active()?.textContent).toBe("Change region");
	expect(document.activeElement).toBe(field());
	await userEvent.keyboard("{Escape}");
	await gone("dialog");
	expect(document.activeElement?.textContent).toBe("Commands");
});

test("filters by letters and keywords, and says when nothing matches", async () => {
	render(<Palette />);
	await open();
	await userEvent.keyboard("env");
	expect(labels()).toEqual(["Variables"]);
	await userEvent.clear(field());
	await userEvent.keyboard("lg");
	expect(labels()).toEqual(["Logs", "Billing"]);
	await userEvent.clear(field());
	await userEvent.keyboard("zzz");
	expect(labels()).toEqual([]);
	expect(field().getAttribute("aria-expanded")).toBe("false");
	expect(
		[...document.querySelectorAll("[aria-live]")].map((region) =>
			region.textContent?.trim(),
		),
	).toContain("No matching commands");
	await expectAccessible();
});

test("Enter runs the command once and closes", async () => {
	pick.mockClear();
	render(<Palette />);
	await open();
	await userEvent.keyboard("bill{Enter}");
	expect(pick).not.toHaveBeenCalled();
	await userEvent.click(screen.getByRole("option", { name: "Billing" }));
	expect(pick).not.toHaveBeenCalled();
	await userEvent.clear(field());
	await userEvent.keyboard("dep{Enter}");
	expect(pick).toHaveBeenCalledTimes(1);
	await gone("dialog");
});

test("a nested page has its own field name, and goes back by key or button", async () => {
	render(<Palette />);
	await open();
	await userEvent.keyboard("region{Enter}");
	expect(labels()).toEqual(["Frankfurt", "London"]);
	expect(screen.getByRole("combobox", { name: "Search regions" })).toBe(
		field(),
	);
	expect(field()).toHaveProperty("value", "");
	await expectAccessible();
	await userEvent.keyboard("lo{Backspace}{Backspace}{Backspace}");
	expect(active()?.textContent).toBe("Change region");
	await userEvent.keyboard("{Enter}{Escape}");
	expect(screen.getByRole("dialog")).toBeTruthy();
	expect(active()?.textContent).toBe("Change region");
	await userEvent.keyboard("{Enter}");
	await userEvent.click(screen.getByRole("button", { name: "Back" }));
	expect(labels()).toContain("Deploy");
	expect(document.activeElement).toBe(field());
});

test("recent commands come first, named by their page, and stay unique", async () => {
	const change = mock();
	render(<Palette defaultRecent={["lon", "logs"]} onRecentChange={change} />);
	await open();
	const recent = screen.getByRole("group", { name: "Recent" });
	expect(recent.textContent).toBe("RecentLondonChange regionLogs");
	expect(labels().filter((label) => label === "Logs")).toHaveLength(1);
	await userEvent.keyboard("deploy{Enter}");
	await gone("dialog");
	expect(change.mock.calls[0]?.[0]).toEqual(["deploy", "lon", "logs"]);
	await open();
	expect(screen.getByRole("group", { name: "Recent" }).textContent).toContain(
		"Deploy",
	);
	await userEvent.keyboard("l");
	expect(screen.queryByRole("group", { name: "Recent" })).toBeNull();
});

test("the shortcut hook opens it once per press", async () => {
	const run = mock();
	render(<Page run={run} />);
	const press = (init: KeyboardEventInit) =>
		fireEvent.keyDown(document.body, { key: "k", ...init });
	expect(press({})).toBeTrue();
	expect(press({ ctrlKey: true })).toBeFalse();
	expect(press({ ctrlKey: true, repeat: true })).toBeFalse();
	expect(run).toHaveBeenCalledTimes(1);
	expect(await screen.findByRole("dialog")).toBeTruthy();
});
