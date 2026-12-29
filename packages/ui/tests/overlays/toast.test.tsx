import { afterEach, expect, mock, test } from "bun:test";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createToaster, Toaster } from "../../src/overlays/toast";
import { expectAccessible } from "../support/axe";
import { swipe } from "../support/swipe";

const toaster = createToaster({ duration: 250 });
const wait = (ms: number) => act(() => Bun.sleep(ms));
const titles = () =>
	[...document.querySelectorAll(".cv-toast-title")].map(
		(title) => title.textContent,
	);

afterEach(() => act(() => toaster.dismiss()));

test("shows, names and removes a toast on time", async () => {
	render(<Toaster toaster={toaster} />);
	act(() => {
		toaster.success("Deployed", { description: "Live in Frankfurt." });
	});
	const region = await screen.findByRole("region", { name: "Notifications" });
	expect(region.className).toBe("cv-toasts");
	expect(titles()).toEqual(["Deployed"]);
	expect(document.querySelector(".cv-glyph--success")).toBeTruthy();
	await expectAccessible();
	await waitFor(() => expect(titles()).toEqual([]));
});

test("announces politely, and errors at once", async () => {
	render(<Toaster toaster={toaster} />);
	act(() => {
		toaster("Saved", { duration: Number.POSITIVE_INFINITY });
		toaster.error("Build failed", { duration: Number.POSITIVE_INFINITY });
	});
	const live = (politeness: string) =>
		[...document.querySelectorAll(`[aria-live="${politeness}"]`)]
			.map((element) => element.textContent)
			.join();
	await waitFor(() => expect(live("polite")).toContain("Saved"));
	expect(live("assertive")).toContain("Build failed");
	expect(live("polite")).not.toContain("Build failed");
});

test("the pointer and keyboard focus hold the timer", async () => {
	render(<Toaster toaster={toaster} />);
	act(() => {
		toaster("Saved");
	});
	const toast = document.querySelector(".cv-toast") as Element;
	await userEvent.hover(toast);
	await wait(400);
	expect(titles()).toEqual(["Saved"]);
	await userEvent.tab();
	await userEvent.tab();
	expect(document.activeElement).toBe(
		screen.getByRole("button", { name: "Dismiss" }),
	);
	await userEvent.unhover(toast);
	await wait(400);
	expect(titles()).toEqual(["Saved"]);
	act(() => (document.activeElement as HTMLElement).blur());
	await waitFor(() => expect(titles()).toEqual([]));
});

test("queues past three, runs the action and dismisses", async () => {
	const undo = mock();
	render(<Toaster toaster={toaster} closeLabel="Close" />);
	act(() => {
		for (const name of ["One", "Two", "Three"])
			toaster(name, { duration: Number.POSITIVE_INFINITY });
		toaster("Four", {
			duration: Number.POSITIVE_INFINITY,
			action: { label: "Undo", onAction: undo },
		});
	});
	await waitFor(() => expect(titles()).toEqual(["Four", "Three", "Two"]));
	await userEvent.click(screen.getByRole("button", { name: "Undo" }));
	expect(undo).toHaveBeenCalledTimes(1);
	await waitFor(() => expect(titles()).toEqual(["Three", "Two", "One"]));
	await userEvent.click(
		screen.getAllByRole("button", { name: "Close" })[0] as Element,
	);
	await waitFor(() => expect(titles()).toEqual(["Two", "One"]));
});

test("a flick sideways or towards its edge dismisses a toast", async () => {
	render(<Toaster toaster={toaster} />);
	const show = async () => {
		act(() => {
			toaster("Saved", { duration: Number.POSITIVE_INFINITY });
		});
		await waitFor(() => expect(titles()).toEqual(["Saved"]));
		return document.querySelector(".cv-toast") as HTMLElement;
	};
	const toast = await show();
	swipe(toast, 0, -60);
	expect(toast.dataset.endingStyle).toBeUndefined();
	swipe(toast, 0, 60);
	await waitFor(() => expect(titles()).toEqual([]));
	swipe(await show(), -60, 0);
	await waitFor(() => expect(titles()).toEqual([]));
});
