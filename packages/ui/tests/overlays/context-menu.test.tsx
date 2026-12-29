import { expect, mock, test } from "bun:test";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
	ContextMenu,
	ContextMenuCheckboxItem,
	ContextMenuContent,
	ContextMenuItem,
	ContextMenuRadioGroup,
	ContextMenuRadioItem,
	ContextMenuSub,
	ContextMenuSubContent,
	ContextMenuSubTrigger,
	ContextMenuTrigger,
} from "../../src/overlays/context-menu";
import { expectAccessible } from "../support/axe";
import { gone } from "../support/gone";

const Files = ({
	onPick = () => {},
	onOpenChange,
}: {
	onPick?: (name: string) => void;
	onOpenChange?: (open: boolean) => void;
}) => (
	<>
		<ContextMenu onOpenChange={(open) => onOpenChange?.(open)}>
			<ContextMenuTrigger data-testid="area">
				<button type="button">worker.ts</button>
			</ContextMenuTrigger>
			<ContextMenuContent aria-label="worker.ts">
				<ContextMenuItem onSelect={() => onPick("open")}>Open</ContextMenuItem>
				<ContextMenuSub>
					<ContextMenuSubTrigger>Move to</ContextMenuSubTrigger>
					<ContextMenuSubContent>
						<ContextMenuItem onSelect={() => onPick("src")}>
							src
						</ContextMenuItem>
						<ContextMenuRadioGroup defaultValue="main">
							<ContextMenuRadioItem value="main">main</ContextMenuRadioItem>
							<ContextMenuRadioItem value="next">next</ContextMenuRadioItem>
						</ContextMenuRadioGroup>
					</ContextMenuSubContent>
				</ContextMenuSub>
				<ContextMenuCheckboxItem value="hidden">Hidden</ContextMenuCheckboxItem>
				<ContextMenuRadioGroup defaultValue="name">
					<ContextMenuRadioItem value="name">Name</ContextMenuRadioItem>
					<ContextMenuRadioItem value="size">Size</ContextMenuRadioItem>
				</ContextMenuRadioGroup>
			</ContextMenuContent>
		</ContextMenu>
		<button type="button">After</button>
	</>
);

const active = () => document.activeElement?.textContent;
const menus = () => screen.queryAllByRole("menu");
const openByKey = async (keys = "{Shift>}{F10}{/Shift}") => {
	await userEvent.tab();
	await userEvent.keyboard(keys);
	await screen.findByRole("menu", { name: "worker.ts" });
};

test("a right click opens it, takes focus in and cancels the native menu", async () => {
	render(<Files />);
	screen.getByRole("button", { name: "worker.ts" }).focus();
	const allowed = fireEvent.contextMenu(screen.getByTestId("area"), {
		clientX: 40,
		clientY: 30,
		button: 2,
	});
	expect(allowed).toBeFalse();
	const menu = await screen.findByRole("menu", { name: "worker.ts" });
	expect(document.activeElement).toBe(menu);
	expect(fireEvent.contextMenu(menu)).toBeFalse();
	await expectAccessible();
	await userEvent.keyboard("{Escape}");
	await gone("menu");
	expect(active()).toBe("worker.ts");
});

test("a right click elsewhere closes it, and one in the area moves it", async () => {
	const change = mock();
	render(<Files onOpenChange={change} />);
	const area = screen.getByTestId("area");
	fireEvent.contextMenu(area, { clientX: 10, clientY: 10 });
	const first = await screen.findByRole("menu");
	fireEvent.pointerDown(area, { button: 2 });
	fireEvent.contextMenu(area, { clientX: 60, clientY: 40 });
	await waitFor(() => expect(menus()).toHaveLength(1));
	expect(menus()[0]).not.toBe(first);
	fireEvent.pointerDown(document.body, { button: 2 });
	await gone("menu");
	expect(change.mock.calls.flat()).toEqual([true, false, true, false]);
});

test.each(["{Shift>}{F10}{/Shift}", "{ContextMenu}"])(
	"%s opens it on the first item and Tab leaves it",
	async (keys) => {
		render(<Files />);
		await openByKey(keys);
		await waitFor(() => expect(active()).toBe("Open"));
		await userEvent.tab();
		await gone("menu");
		expect(active()).toBe("After");
	},
);

test("arrows open and close a submenu, Escape closes one level", async () => {
	const pick = mock();
	render(<Files onPick={pick} />);
	await openByKey();
	await userEvent.keyboard("m");
	const trigger = screen.getByRole("menuitem", { name: "Move to" });
	expect(document.activeElement).toBe(trigger);
	expect(trigger.getAttribute("aria-expanded")).toBe("false");
	await userEvent.keyboard("{ArrowRight}");
	const sub = await screen.findByRole("menu", { name: "Move to" });
	expect(trigger.getAttribute("aria-controls")).toBe(sub.id);
	await waitFor(() => expect(active()).toBe("src"));
	await expectAccessible();
	await userEvent.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}");
	expect(active()).toBe("src");
	await userEvent.keyboard("{ArrowLeft}");
	await waitFor(() => expect(menus()).toHaveLength(1));
	expect(document.activeElement).toBe(trigger);
	await userEvent.keyboard("{Enter}");
	await waitFor(() => expect(active()).toBe("src"));
	await userEvent.keyboard("{Escape}");
	await waitFor(() => expect(menus()).toHaveLength(1));
	expect(document.activeElement).toBe(trigger);
	await userEvent.keyboard("{ArrowRight}");
	await waitFor(() => expect(active()).toBe("src"));
	await userEvent.keyboard("{Enter}");
	await gone("menu");
	expect(pick.mock.calls).toEqual([["src"]]);
	expect(active()).toBe("worker.ts");
});

test("the arrows swap in right-to-left text", async () => {
	render(
		<div style={{ direction: "rtl" }}>
			<Files />
		</div>,
	);
	await openByKey();
	await userEvent.keyboard("m{ArrowRight}");
	expect(menus()).toHaveLength(1);
	await userEvent.keyboard("{ArrowLeft}");
	await waitFor(() => expect(active()).toBe("src"));
	await userEvent.keyboard("{ArrowRight}");
	await waitFor(() => expect(menus()).toHaveLength(1));
});

test("hovering opens a submenu without moving focus into it", async () => {
	render(<Files />);
	await openByKey();
	const trigger = screen.getByRole("menuitem", { name: "Move to" });
	await userEvent.hover(trigger);
	await screen.findByRole("menu", { name: "Move to" });
	expect(document.activeElement).toBe(trigger);
	await userEvent.hover(screen.getByRole("menuitem", { name: "src" }));
	expect(active()).toBe("src");
	expect(menus()).toHaveLength(2);
	await userEvent.hover(screen.getByRole("menuitem", { name: "Open" }));
	await waitFor(() => expect(menus()).toHaveLength(1));
	expect(active()).toBe("Open");
});

test("choices at both levels survive a reopen", async () => {
	render(<Files />);
	const checked = (name: string) =>
		screen
			.getByRole(
				/^(Hidden)$/.test(name) ? "menuitemcheckbox" : "menuitemradio",
				{
					name,
				},
			)
			.getAttribute("aria-checked");
	await openByKey();
	await userEvent.click(
		screen.getByRole("menuitemcheckbox", { name: "Hidden" }),
	);
	await userEvent.click(screen.getByRole("menuitemradio", { name: "Size" }));
	await userEvent.click(screen.getByRole("menuitem", { name: "Move to" }));
	await userEvent.click(
		await screen.findByRole("menuitemradio", { name: "next" }),
	);
	await userEvent.click(document.body);
	await gone("menu");
	fireEvent.contextMenu(screen.getByTestId("area"));
	await screen.findByRole("menu");
	expect(checked("Hidden")).toBe("true");
	expect(checked("Size")).toBe("true");
	await userEvent.click(screen.getByRole("menuitem", { name: "Move to" }));
	await screen.findByRole("menuitemradio", { name: "next" });
	expect(checked("next")).toBe("true");
	expect(checked("main")).toBe("false");
});
