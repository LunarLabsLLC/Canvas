import { expect, mock, test } from "bun:test";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "../../src/foundations/button";
import {
	AlertDialog,
	AlertDialogActions,
	AlertDialogClose,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "../../src/overlays/alert-dialog";
import {
	Dialog,
	DialogActions,
	DialogBody,
	DialogClose,
	DialogContent,
	DialogDescription,
	type DialogProps,
	DialogTitle,
	DialogTrigger,
} from "../../src/overlays/dialog";
import { expectAccessible } from "../support/axe";
import { gone } from "../support/gone";

function Rename(props: DialogProps) {
	return (
		<Dialog {...props}>
			<DialogTrigger render={<Button variant="secondary" />}>
				Rename
			</DialogTrigger>
			<DialogContent size="lg">
				<DialogTitle>Rename project</DialogTitle>
				<DialogDescription>Old links keep working.</DialogDescription>
				<DialogBody>
					<input aria-label="Name" />
				</DialogBody>
				<DialogActions>
					<DialogClose render={<Button variant="secondary" />}>
						Cancel
					</DialogClose>
					<Button>Save</Button>
				</DialogActions>
			</DialogContent>
		</Dialog>
	);
}

const backdrop = () => {
	const element = document.querySelector(".cv-backdrop");
	if (!element) throw new Error("No backdrop");
	return element;
};

test("opens from the keyboard, traps Tab and returns focus on Escape", async () => {
	render(
		<>
			<Rename />
			<button type="button">Outside</button>
		</>,
	);
	await userEvent.tab();
	const trigger = document.activeElement;
	await userEvent.keyboard("{Enter}");
	const dialog = await screen.findByRole("dialog", { name: "Rename project" });
	expect(dialog.getAttribute("aria-modal")).toBe("true");
	expect(dialog.className).toBe("cv-dialog cv-dialog--lg");
	expect(
		document.getElementById(dialog.getAttribute("aria-describedby") ?? "")
			?.textContent,
	).toBe("Old links keep working.");
	await waitFor(() =>
		expect(document.activeElement).toBe(screen.getByLabelText("Name")),
	);
	await expectAccessible(dialog);
	for (let press = 0; press < 5; press++) {
		await userEvent.tab();
		expect(dialog.contains(document.activeElement)).toBeTrue();
	}
	await userEvent.keyboard("{Escape}");
	await gone("dialog");
	expect(document.activeElement).toBe(trigger);
});

test("a press outside or on Cancel closes it", async () => {
	const change = mock();
	render(<Rename onOpenChange={(open) => change(open)} />);
	await userEvent.click(screen.getByRole("button", { name: "Rename" }));
	await userEvent.click(await screen.findByRole("button", { name: "Cancel" }));
	await gone("dialog");
	await userEvent.click(screen.getByRole("button", { name: "Rename" }));
	await screen.findByRole("dialog");
	await userEvent.click(backdrop());
	await gone("dialog");
	expect(change.mock.calls).toEqual([[true], [false], [true], [false]]);
});

test("a controlled dialog stays until its owner closes it", async () => {
	const change = mock();
	const { rerender } = render(
		<Rename open onOpenChange={(open) => change(open)} />,
	);
	await userEvent.keyboard("{Escape}");
	expect(change.mock.calls).toEqual([[false]]);
	expect(screen.getByRole("dialog")).toBeTruthy();
	rerender(<Rename open={false} />);
	await gone("dialog");
});

test("an alert dialog ignores outside presses and starts on the safe choice", async () => {
	render(
		<AlertDialog>
			<AlertDialogTrigger render={<Button variant="danger" />}>
				Delete
			</AlertDialogTrigger>
			<AlertDialogContent>
				<AlertDialogTitle>Delete lagoon-web?</AlertDialogTitle>
				<AlertDialogDescription>You cannot undo it.</AlertDialogDescription>
				<AlertDialogActions>
					<AlertDialogClose render={<Button variant="secondary" />}>
						Keep project
					</AlertDialogClose>
					<AlertDialogClose render={<Button variant="danger" />}>
						Delete project
					</AlertDialogClose>
				</AlertDialogActions>
			</AlertDialogContent>
		</AlertDialog>,
	);
	const trigger = screen.getByRole("button", { name: "Delete" });
	await userEvent.click(trigger);
	const dialog = await screen.findByRole("alertdialog", {
		name: "Delete lagoon-web?",
	});
	await waitFor(() =>
		expect(document.activeElement?.textContent).toBe("Keep project"),
	);
	await expectAccessible(dialog);
	await userEvent.click(backdrop());
	expect(screen.getByRole("alertdialog")).toBe(dialog);
	await userEvent.keyboard("{Escape}");
	await gone("alertdialog");
	expect(document.activeElement).toBe(trigger);
});
