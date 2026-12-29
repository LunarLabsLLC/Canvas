import { expect, mock, test } from "bun:test";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "../../src/foundations/button";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuSeparator,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
	DropdownMenuTrigger,
} from "../../src/overlays/dropdown-menu";
import { expectAccessible } from "../support/axe";
import { gone } from "../support/gone";

function Options({ onPick }: { onPick: (name: string) => void }) {
	return (
		<DropdownMenu>
			<DropdownMenuTrigger render={<Button />}>Options</DropdownMenuTrigger>
			<DropdownMenuContent>
				<DropdownMenuItem onSelect={() => onPick("open")}>
					Open
				</DropdownMenuItem>
				<DropdownMenuItem disabled onSelect={() => onPick("move")}>
					Move
				</DropdownMenuItem>
				<DropdownMenuItem destructive onSelect={() => onPick("delete")}>
					Delete
				</DropdownMenuItem>
				<DropdownMenuSeparator />
				<DropdownMenuCheckboxItem value="pinned" defaultChecked>
					Pinned
				</DropdownMenuCheckboxItem>
				<DropdownMenuGroup>
					<DropdownMenuLabel>Sort by</DropdownMenuLabel>
					<DropdownMenuRadioGroup defaultValue="name">
						<DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
						<DropdownMenuRadioItem value="edited">Edited</DropdownMenuRadioItem>
					</DropdownMenuRadioGroup>
				</DropdownMenuGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}

const active = () =>
	document.querySelector("[role^=menuitem][data-highlighted]")?.textContent;

test("arrows, Home, End and letters move through the menu", async () => {
	render(<Options onPick={mock()} />);
	const trigger = screen.getByRole("button", { name: "Options" });
	await userEvent.tab();
	await userEvent.keyboard("{ArrowDown}");
	const menu = await screen.findByRole("menu", { name: "Options" });
	expect(trigger.getAttribute("aria-expanded")).toBe("true");
	await waitFor(() => expect(active()).toBe("Open"));
	await expectAccessible(menu);
	await userEvent.keyboard("{End}");
	expect(active()).toBe("Edited");
	await userEvent.keyboard("{Home}");
	expect(active()).toBe("Open");
	await userEvent.keyboard("d");
	expect(active()).toBe("Delete");
	await userEvent.keyboard("{Escape}");
	await gone("menu");
	expect(document.activeElement).toBe(trigger);
});

test("Enter picks an item once and a disabled item never fires", async () => {
	const pick = mock();
	render(<Options onPick={pick} />);
	await userEvent.click(screen.getByRole("button", { name: "Options" }));
	await userEvent.click(await screen.findByRole("menuitem", { name: "Move" }));
	expect(pick).not.toHaveBeenCalled();
	const remove = screen.getByRole("menuitem", { name: "Delete" });
	expect(remove.className).toBe("cv-menu-item cv-menu-item--danger");
	await userEvent.keyboard("{Home}d{Enter}");
	expect(pick.mock.calls).toEqual([["delete"]]);
	await gone("menu");
});

test("checkbox and radio items carry their state", async () => {
	render(<Options onPick={mock()} />);
	await userEvent.click(screen.getByRole("button", { name: "Options" }));
	const pinned = await screen.findByRole("menuitemcheckbox", {
		name: "Pinned",
	});
	expect(pinned.getAttribute("aria-checked")).toBe("true");
	await userEvent.click(pinned);
	expect(pinned.getAttribute("aria-checked")).toBe("false");
	const edited = screen.queryByRole("menuitemradio", { name: "Edited" });
	expect(edited?.getAttribute("aria-checked")).toBe("false");
	await userEvent.click(edited as Element);
	expect(edited?.getAttribute("aria-checked")).toBe("true");
});

const Move = ({ onPick }: { onPick?: (name: string) => void }) => (
	<DropdownMenu>
		<DropdownMenuTrigger render={<Button />}>Options</DropdownMenuTrigger>
		<DropdownMenuContent>
			<DropdownMenuItem>Open</DropdownMenuItem>
			<DropdownMenuSub>
				<DropdownMenuSubTrigger>Move to</DropdownMenuSubTrigger>
				<DropdownMenuSubContent>
					<DropdownMenuItem onSelect={() => onPick?.("drafts")}>
						Drafts
					</DropdownMenuItem>
					<DropdownMenuItem>Archive</DropdownMenuItem>
				</DropdownMenuSubContent>
			</DropdownMenuSub>
		</DropdownMenuContent>
	</DropdownMenu>
);

test.each([
	["ltr", "{ArrowRight}", "{ArrowLeft}"],
	["rtl", "{ArrowLeft}", "{ArrowRight}"],
] as const)(
	"in %s, %s opens a submenu and %s closes it",
	async (direction, forward, back) => {
		const pick = mock();
		render(
			<div style={{ direction }}>
				<Move onPick={pick} />
			</div>,
		);
		const trigger = screen.getByRole("button", { name: "Options" });
		await userEvent.tab();
		await userEvent.keyboard("{Enter}");
		await waitFor(() => expect(active()).toBe("Open"));
		await userEvent.keyboard(`{ArrowDown}${back}`);
		const item = screen.getByRole("menuitem", { name: "Move to" });
		expect(document.activeElement).toBe(item);
		expect(item.getAttribute("aria-expanded")).toBe("false");
		await userEvent.keyboard(forward);
		const submenu = await screen.findByRole("menu", { name: "Move to" });
		expect(item.getAttribute("aria-expanded")).toBe("true");
		expect(item.getAttribute("aria-controls")).toBe(submenu.id);
		await waitFor(() => expect(active()).toBe("Drafts"));
		await expectAccessible();
		await userEvent.keyboard(back);
		await waitFor(() => expect(screen.getAllByRole("menu")).toHaveLength(1));
		expect(document.activeElement).toBe(item);
		await userEvent.keyboard(forward);
		await waitFor(() => expect(active()).toBe("Drafts"));
		await userEvent.keyboard("{Enter}");
		await gone("menu");
		expect(pick.mock.calls).toEqual([["drafts"]]);
		expect(document.activeElement).toBe(trigger);
	},
);

test("a press opens a submenu and Escape closes one menu at a time", async () => {
	render(<Move />);
	const trigger = screen.getByRole("button", { name: "Options" });
	await userEvent.click(trigger);
	await userEvent.click(
		await screen.findByRole("menuitem", { name: "Move to" }),
	);
	await userEvent.click(
		await screen.findByRole("menuitem", { name: "Archive" }),
	);
	await gone("menu");
	await userEvent.click(trigger);
	await userEvent.click(
		await screen.findByRole("menuitem", { name: "Move to" }),
	);
	await screen.findByRole("menu", { name: "Move to" });
	await userEvent.keyboard("{Escape}");
	await waitFor(() => expect(screen.getAllByRole("menu")).toHaveLength(1));
	await userEvent.keyboard("{Escape}");
	await gone("menu");
	expect(document.activeElement).toBe(trigger);
});
