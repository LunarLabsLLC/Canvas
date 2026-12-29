import { expect, mock, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
	HoverCard,
	HoverCardContent,
	type HoverCardProps,
	HoverCardTrigger,
} from "../../src/overlays/hover-card";
import { expectAccessible } from "../support/axe";

const Mention = (props: HoverCardProps) => (
	<>
		<HoverCard delay={40} closeDelay={40} {...props}>
			<HoverCardTrigger href="#mira">Mira</HoverCardTrigger>
			<HoverCardContent>
				Owner of lagoon-web <a href="#deployments">14 deployments</a>
			</HoverCardContent>
		</HoverCard>
		<button type="button">After</button>
	</>
);

const wait = (ms = 60) => act(() => Bun.sleep(ms));
const trigger = () => screen.getByRole("link", { name: "Mira" });
const card = () => document.querySelector<HTMLElement>(".cv-popover");
const reasons = (change: ReturnType<typeof mock>) =>
	change.mock.calls.map(([open, { reason }]) => [open, reason]);

test("hover opens after a delay, and the card holds it open", async () => {
	const change = mock();
	render(<Mention onOpenChange={change} />);
	await userEvent.hover(trigger());
	expect(card()).toBeNull();
	await wait();
	expect(trigger().getAttribute("aria-describedby")).toBe(card()?.id as string);
	await expectAccessible();
	await userEvent.hover(card() as HTMLElement);
	await wait();
	expect(card()).toBeTruthy();
	await userEvent.unhover(card() as HTMLElement);
	await wait();
	expect(card()).toBeNull();
	expect(trigger().hasAttribute("aria-describedby")).toBe(false);
	expect(reasons(change)).toEqual([
		[true, "trigger-hover"],
		[false, "trigger-hover"],
	]);
});

test("a pointer on its way to the card keeps it open", async () => {
	render(<Mention defaultOpen closeDelay={80} />);
	(card() as HTMLElement).getBoundingClientRect = () =>
		new DOMRect(0, 100, 300, 100);
	const move = (clientX: number, clientY: number) =>
		fireEvent.pointerMove(document.body, { clientX, clientY });
	fireEvent.pointerOut(trigger(), {
		clientX: 20,
		clientY: 20,
		relatedTarget: document.body,
	});
	for (const y of [40, 60, 80]) {
		await wait(50);
		move(20 + y, y);
	}
	expect(card()).toBeTruthy();
	await wait(50);
	move(600, 20);
	await wait(60);
	expect(card()).toBeNull();
});

test("keyboard focus opens it, Tab reaches inside and leaving closes it", async () => {
	render(<Mention />);
	await userEvent.tab();
	await wait();
	expect(card()).toBeTruthy();
	await userEvent.tab();
	expect(document.activeElement?.textContent).toBe("14 deployments");
	expect(card()).toBeTruthy();
	await userEvent.keyboard("{Escape}");
	expect(card()).toBeNull();
	expect(document.activeElement).toBe(trigger());
	await userEvent.tab({ shift: true });
	await userEvent.tab();
	await wait();
	await userEvent.tab();
	await userEvent.tab();
	expect(document.activeElement?.textContent).toBe("After");
	expect(card()).toBeNull();
});

test("Escape closes it and leaves focus alone", async () => {
	render(<Mention />);
	await userEvent.tab();
	await wait();
	await userEvent.keyboard("{Escape}");
	expect(card()).toBeNull();
	expect(document.activeElement).toBe(trigger());
	await wait();
	expect(card()).toBeNull();
});

test("touch and a press never open it", async () => {
	render(<Mention />);
	fireEvent.pointerOver(trigger(), { pointerType: "touch" });
	await wait();
	expect(card()).toBeNull();
	await userEvent.click(trigger());
	await wait();
	expect(card()).toBeNull();
});
