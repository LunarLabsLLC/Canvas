import { afterEach, expect, test } from "bun:test";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
	createToaster,
	Toaster,
	type ToasterProps,
} from "../../../src/overlays/toast";

const toaster = createToaster({ duration: 200 });
const wait = (ms: number) => act(() => Bun.sleep(ms));
const toasts = () => [...document.querySelectorAll<HTMLElement>(".cv-toast")];
const show = (title: string, duration?: number) =>
	act(() => {
		toaster(title, { duration });
	});
const Page = (props: ToasterProps) => (
	<>
		<button type="button">Save</button>
		<Toaster toaster={toaster} {...props} />
	</>
);
const save = () => screen.getByRole("button", { name: "Save" });

afterEach(() => act(() => toaster.dismiss()));

test("focus set by a script holds the timer after pointer use", async () => {
	render(<Page />);
	await userEvent.click(save());
	show("Saved");
	act(() => toasts()[0]?.focus());
	await wait(350);
	expect(toasts()).toHaveLength(1);
	act(() => save().focus());
	await waitFor(() => expect(toasts()).toHaveLength(0));
});

test("focus on a control inside holds every toast in the stack", async () => {
	render(<Page />);
	show("One");
	show("Two");
	act(() => screen.getAllByRole("button", { name: "Dismiss" })[0]?.focus());
	await wait(350);
	expect(toasts()).toHaveLength(2);
	act(() => save().focus());
	await waitFor(() => expect(toasts()).toHaveLength(0));
});

test("time already spent counts once the hold ends", async () => {
	render(<Page />);
	show("Saved", 600);
	await wait(400);
	act(() => toasts()[0]?.focus());
	await wait(100);
	const resumed = performance.now();
	act(() => save().focus());
	await waitFor(() => expect(toasts()).toHaveLength(0));
	expect(performance.now() - resumed).toBeLessThan(400);
});

test("a hold does not outlive the toast it was on", async () => {
	render(<Page />);
	show("One");
	await userEvent.hover(toasts()[0] as Element);
	act(() => toaster.dismiss());
	await waitFor(() => expect(toasts()).toHaveLength(0));
	show("Two");
	await waitFor(() => expect(toasts()).toHaveLength(0));

	act(() => {
		toaster("Three", { id: "three", action: { label: "Undo" } });
	});
	act(() => screen.getByRole("button", { name: "Undo" }).focus());
	act(() => {
		toaster.update("three", { action: undefined });
	});
	await waitFor(() => expect(toasts()).toHaveLength(0));
});

test("F6 moves into the newest toast and back", async () => {
	render(<Page />);
	save().focus();
	await userEvent.keyboard("{F6}");
	expect(document.activeElement).toBe(save());
	show("One");
	show("Two");
	const region = screen.getByRole("region", { name: "Notifications" });
	expect(region.getAttribute("aria-keyshortcuts")).toBe("F6");
	await userEvent.keyboard("{F6}");
	expect(document.activeElement).toBe(toasts()[0] as Element);
	expect(document.activeElement?.textContent).toContain("Two");
	await userEvent.keyboard("{F6}");
	expect(document.activeElement).toBe(save());
});

test("F6 leaves a toast even when nothing had focus before", async () => {
	render(<Page />);
	show("One");
	act(() => (document.activeElement as HTMLElement | null)?.blur());
	await userEvent.keyboard("{F6}");
	expect(document.activeElement).toBe(toasts()[0] as Element);
	await userEvent.keyboard("{F6}");
	expect(document.activeElement).toBe(document.body);
	await waitFor(() => expect(toasts()).toHaveLength(0));
});

test("the hotkey can be another key or none", async () => {
	const { rerender } = render(<Page shortcut="Alt+T" />);
	show("One", Number.POSITIVE_INFINITY);
	save().focus();
	await userEvent.keyboard("{F6}");
	expect(document.activeElement).toBe(save());
	await userEvent.keyboard("{Alt>}t{/Alt}");
	expect(document.activeElement).toBe(toasts()[0] as Element);
	rerender(<Page shortcut={null} />);
	act(() => save().focus());
	await userEvent.keyboard("{F6}");
	expect(document.activeElement).toBe(save());
	expect(
		screen.getByRole("region").getAttribute("aria-keyshortcuts"),
	).toBeNull();
});

test("closing a toast from the keyboard moves on to the next one", async () => {
	render(<Page />);
	show("One", Number.POSITIVE_INFINITY);
	show("Two", Number.POSITIVE_INFINITY);
	save().focus();
	await userEvent.keyboard("{F6}{Escape}");
	await waitFor(() => expect(toasts()).toHaveLength(1));
	expect(document.activeElement).toBe(toasts()[0] as Element);
	await userEvent.keyboard("{Escape}");
	await waitFor(() => expect(toasts()).toHaveLength(0));
	expect(document.activeElement).toBe(save());
});
