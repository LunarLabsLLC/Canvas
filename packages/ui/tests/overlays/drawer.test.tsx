import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
	Drawer,
	DrawerBody,
	DrawerClose,
	DrawerContent,
	type DrawerContentProps,
	DrawerDescription,
	DrawerHandle,
	DrawerHeader,
	type DrawerProps,
	DrawerTitle,
	DrawerTrigger,
} from "../../src/overlays/drawer";
import { expectAccessible } from "../support/axe";
import { gone } from "../support/gone";
import { swipe } from "../support/swipe";

const size = Object.getOwnPropertyDescriptors(HTMLElement.prototype);
beforeAll(() => {
	for (const name of ["offsetWidth", "offsetHeight"] as const)
		Object.defineProperty(HTMLElement.prototype, name, {
			configurable: true,
			get: () => 400,
		});
});
afterAll(() => {
	for (const name of ["offsetWidth", "offsetHeight"] as const)
		Object.defineProperty(HTMLElement.prototype, name, {
			...size[name],
			configurable: true,
		});
});

const Filters = ({
	side,
	...props
}: DrawerProps & Pick<DrawerContentProps, "side">) => (
	<>
		<Drawer {...props}>
			<DrawerTrigger>Filters</DrawerTrigger>
			<DrawerContent side={side}>
				<DrawerHandle />
				<DrawerHeader>
					<DrawerTitle>Filter deployments</DrawerTitle>
					<DrawerDescription>Every environment.</DrawerDescription>
				</DrawerHeader>
				<DrawerBody>
					<input aria-label="Branch" />
				</DrawerBody>
				<DrawerClose>Done</DrawerClose>
			</DrawerContent>
		</Drawer>
		<button type="button">Page</button>
	</>
);

const drawer = () => screen.getByRole("dialog", { name: "Filter deployments" });
const open = async () => {
	await userEvent.click(screen.getByRole("button", { name: "Filters" }));
	return drawer();
};
const reasons = (change: ReturnType<typeof mock>) =>
	change.mock.calls.map(([value, { reason }]) => [value, reason]);

test("a modal drawer holds Tab and returns focus on Escape", async () => {
	render(<Filters />);
	const element = await open();
	expect(element.getAttribute("aria-modal")).toBe("true");
	expect(element.dataset.side).toBe("end");
	expect(document.activeElement?.getAttribute("aria-label")).toBe("Branch");
	await expectAccessible();
	await userEvent.tab({ shift: true });
	expect(document.activeElement?.textContent).toBe("Done");
	await userEvent.tab();
	expect(document.activeElement?.getAttribute("aria-label")).toBe("Branch");
	await userEvent.keyboard("{Escape}");
	await gone("dialog");
	expect(document.activeElement?.textContent).toBe("Filters");
});

test("a drawer beside the page leaves the page usable", async () => {
	render(<Filters modal={false} />);
	const element = await open();
	expect(element.hasAttribute("aria-modal")).toBe(false);
	expect(document.querySelector(".cv-backdrop")).toBeNull();
	expect(document.documentElement.style.overflow).toBe("");
	await expectAccessible();
	await userEvent.click(screen.getByRole("button", { name: "Page" }));
	expect(drawer()).toBeTruthy();
	await userEvent.click(screen.getByRole("button", { name: "Filters" }));
	await gone("dialog");
	await open();
	await userEvent.click(screen.getByRole("button", { name: "Done" }));
	await gone("dialog");
	expect(document.activeElement?.textContent).toBe("Filters");
});

test.each([
	["end", 60, 0],
	["start", -60, 0],
	["top", 0, -60],
	["bottom", 0, 60],
] as const)("a flick towards the %s side closes it", async (side, x, y) => {
	const change = mock();
	render(<Filters side={side} onOpenChange={change} />);
	const element = await open();
	swipe(element, -x, -y);
	expect(drawer()).toBeTruthy();
	expect(element.style.getPropertyValue("--drawer-swipe")).toBe("0px 0px");
	swipe(element, x, y, screen.getByRole("textbox"));
	expect(drawer()).toBeTruthy();
	swipe(element, x, y);
	await gone("dialog");
	expect(reasons(change)).toEqual([
		[true, "trigger-press"],
		[false, "swipe"],
	]);
});

test("the start side is on the right in a right to left page", async () => {
	document.documentElement.style.direction = "rtl";
	render(<Filters side="start" />);
	swipe(await open(), 60, 0);
	await gone("dialog");
	document.documentElement.style.direction = "";
});

test("a drawer that can't be dismissed, or refuses, slides back", async () => {
	const { unmount } = render(<Filters dismissible={false} />);
	const element = await open();
	swipe(element, 60, 0);
	expect(element.style.getPropertyValue("--drawer-swipe")).toBe("0px 0px");
	expect(drawer()).toBeTruthy();
	unmount();
	render(<Filters open />);
	swipe(drawer(), 60, 0);
	expect(drawer().style.getPropertyValue("--drawer-swipe")).toBe("60px 0px");
	await waitFor(() =>
		expect(drawer().style.getPropertyValue("--drawer-swipe")).toBe("0px 0px"),
	);
});

test("a sheet moves between its snap points by swipe, press and arrow keys", async () => {
	const change = mock();
	render(
		<Filters
			side="bottom"
			snapPoints={[0.9, 0.4]}
			onSnapPointChange={change}
		/>,
	);
	const element = await open();
	const handle = screen.getByRole("button", { name: "Resize" });
	const snap = () => element.style.getPropertyValue("--drawer-snap");
	expect(snap()).toBe("0.4");
	expect(handle.getAttribute("aria-expanded")).toBe("false");
	await expectAccessible();
	swipe(element, 0, -60, handle);
	expect(snap()).toBe("0.9");
	expect(handle.getAttribute("aria-expanded")).toBe("true");
	swipe(element, 0, 60);
	expect(snap()).toBe("0.4");
	handle.focus();
	await userEvent.keyboard("{ArrowUp}{ArrowUp}{ArrowDown}{Enter}");
	expect(reasons(change)).toEqual([
		[0.9, "swipe"],
		[0.4, "swipe"],
		[0.9, "step-key"],
		[0.4, "step-key"],
		[0.9, "handle-press"],
	]);
	await userEvent.keyboard("{Enter}");
	swipe(element, 0, 60);
	await gone("dialog");
});
