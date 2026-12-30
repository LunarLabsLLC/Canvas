import { expect, test } from "bun:test";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode, useRef, useState } from "react";
import {
	Dialog,
	DialogClose,
	DialogContent,
	type DialogContentProps,
	DialogTitle,
	DialogTrigger,
} from "../../../src/overlays/dialog";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "../../../src/overlays/dropdown-menu";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "../../../src/overlays/popover";
import { gone } from "../../support/gone";

const button = (name: string) => screen.getByRole("button", { name });
const focused = () => document.activeElement;

function Delete() {
	const [open, setOpen] = useState(false);
	return (
		<>
			<DropdownMenu>
				<DropdownMenuTrigger>Project</DropdownMenuTrigger>
				<DropdownMenuContent>
					<DropdownMenuItem onSelect={() => setOpen(true)}>
						Delete
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>
			<Dialog open={open} onOpenChange={setOpen}>
				<DialogContent>
					<DialogTitle>Delete project</DialogTitle>
					<DialogClose>Keep</DialogClose>
				</DialogContent>
			</Dialog>
		</>
	);
}

test("a dialog opened from a menu item returns to the menu trigger", async () => {
	render(
		<StrictMode>
			<Delete />
		</StrictMode>,
	);
	button("Project").focus();
	await userEvent.keyboard("{Enter}{Enter}");
	await gone("menu");
	expect(focused()).toBe(button("Keep"));
	await userEvent.keyboard("{Escape}");
	await gone("dialog");
	expect(focused()).toBe(button("Project"));
});

function Targets(props: DialogContentProps) {
	return (
		<>
			<Dialog>
				<DialogTrigger>Open</DialogTrigger>
				<DialogContent {...props}>
					<DialogTitle>Rename</DialogTitle>
					<input aria-label="Name" />
					<DialogClose>Save</DialogClose>
				</DialogContent>
			</Dialog>
			<button type="button" id="next">
				Next
			</button>
		</>
	);
}

test("initialFocus and finalFocus pick where focus goes", async () => {
	render(<Targets initialFocus="button" finalFocus="#next" />);
	await userEvent.click(button("Open"));
	expect(focused()).toBe(button("Save"));
	await userEvent.keyboard("{Enter}");
	await gone("dialog");
	expect(focused()).toBe(button("Next"));
});

test("initialFocus content focuses the dialog itself", async () => {
	render(<Targets initialFocus="content" />);
	await userEvent.click(button("Open"));
	expect(focused()).toBe(screen.getByRole("dialog"));
});

test("autoFocus inside a dialog wins over the first control", async () => {
	render(
		<Dialog>
			<DialogTrigger>Open</DialogTrigger>
			<DialogContent aria-label="Search">
				<button type="button">Help</button>
				<input aria-label="Query" {...{ autoFocus: true }} />
			</DialogContent>
		</Dialog>,
	);
	await userEvent.click(button("Open"));
	expect(focused()).toBe(screen.getByRole("textbox"));
});

test("a popover left for another control does not pull focus back", async () => {
	render(
		<>
			<Popover>
				<PopoverTrigger>Filter</PopoverTrigger>
				<PopoverContent aria-label="Filter">
					<input aria-label="Name" />
				</PopoverContent>
			</Popover>
			<input aria-label="Outside" />
		</>,
	);
	await userEvent.click(button("Filter"));
	const outside = screen.getByLabelText("Outside");
	await userEvent.click(outside);
	await gone("dialog");
	expect(focused()).toBe(outside);
});

function Row({ open }: { open: boolean }) {
	const row = useRef<HTMLButtonElement>(null);
	return (
		<>
			<button type="button" ref={row}>
				Row
			</button>
			{open && (
				<Dialog defaultOpen>
					<DialogContent finalFocus={() => row.current} aria-label="Panel">
						<input aria-label="Name" />
					</DialogContent>
				</Dialog>
			)}
		</>
	);
}

test("focus returns when the whole overlay unmounts", async () => {
	const { rerender } = render(<Row open />);
	await waitFor(() => expect(focused()).toBe(screen.getByRole("textbox")));
	await act(async () => rerender(<Row open={false} />));
	expect(focused()).toBe(button("Row"));
});
