import { expect, mock, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Stepper, type StepperProps } from "../../src/navigation/stepper";
import { expectAccessible } from "../support/axe";

const steps = [
	{ label: "Account" },
	{ label: "Plan", description: "Monthly or yearly" },
	{ label: "Payment" },
	{ label: "Review" },
];
const Checkout = (props: Partial<StepperProps>) => (
	<Stepper steps={steps} {...props} />
);
const buttons = () =>
	screen.queryAllByRole("button").map(({ textContent }) => textContent);
const current = () =>
	document.querySelector('[aria-current="step"] .cv-stepper-label')
		?.textContent;

test("a linear stepper goes back but not ahead", async () => {
	const change = mock();
	render(<Checkout defaultStep={3} onStepChange={(step) => change(step)} />);
	expect(screen.getByRole("navigation", { name: "Progress" }).tagName).toBe(
		"NAV",
	);
	expect(screen.getAllByRole("listitem")).toHaveLength(4);
	expect(current()).toBe("Payment");
	expect(
		screen
			.getAllByRole("button")
			.map((button) => button.querySelector(".cv-stepper-label")?.textContent),
	).toEqual(["Account", "Plan", "Payment"]);
	expect(
		screen.getByRole("button", {
			name: "Plan Completed",
			description: "Monthly or yearly",
		}).textContent,
	).toContain("Plan");
	await expectAccessible();
	await userEvent.tab();
	await userEvent.tab();
	await userEvent.keyboard("{Enter}");
	expect(change).toHaveBeenLastCalledWith(2);
	expect(current()).toBe("Plan");
	await userEvent.tab({ shift: true });
	await userEvent.keyboard(" ");
	expect(current()).toBe("Account");
	expect(screen.getAllByRole("button")).toHaveLength(1);
});

test("a linear stepper opens ahead once the steps before are complete", async () => {
	render(
		<Checkout
			steps={steps.map((step, index) => ({ ...step, complete: index < 2 }))}
		/>,
	);
	expect(screen.getAllByRole("button")).toHaveLength(3);
	await userEvent.click(screen.getByRole("button", { name: "Payment" }));
	expect(current()).toBe("Payment");
});

test("a stepper in any order skips disabled steps and names errors", async () => {
	render(
		<Checkout
			linear={false}
			steps={[
				{ label: "Account", complete: true },
				{ label: "Plan", error: true },
				{ label: "Payment", disabled: true },
				{ label: "Review" },
			]}
		/>,
	);
	expect(
		screen
			.getByRole("button", { name: "Account Completed" })
			.getAttribute("aria-current"),
	).toBe("step");
	expect(screen.getByRole("button", { name: "Plan Error" }).tagName).toBe(
		"BUTTON",
	);
	await expectAccessible();
	await userEvent.click(screen.getByRole("button", { name: "Payment" }));
	expect(current()).toBe("Account");
	await userEvent.tab();
	await userEvent.tab();
	await userEvent.tab();
	await userEvent.keyboard("{Enter}");
	expect(current()).toBe("Review");
});

test("a step past the last one completes them all", () => {
	render(<Checkout defaultStep={5} />);
	expect(current()).toBeUndefined();
	expect(screen.getAllByText("Completed")).toHaveLength(4);
});

test("a controlled stepper waits for its owner", async () => {
	const change = mock();
	render(<Checkout step={2} onStepChange={change} />);
	await userEvent.click(screen.getByRole("button", { name: /Account/ }));
	expect(change).toHaveBeenCalledTimes(1);
	expect(current()).toBe("Plan");
});

test("without a handler a controlled stepper only shows progress", async () => {
	render(<Checkout step={2} orientation="vertical" />);
	expect(buttons()).toEqual([]);
	expect(current()).toBe("Plan");
	await expectAccessible();
});
