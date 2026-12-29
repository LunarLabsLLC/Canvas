import { expect, test } from "bun:test";
import { act } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { expectAccessible } from "./support/axe";
import { Everything } from "./support/everything";

function renderOnServer() {
	const server = Bun.spawnSync(
		["bun", `${import.meta.dir}/support/server.tsx`],
		{ cwd: `${import.meta.dir}/..` },
	);
	expect(server.stderr.toString()).toBe("");
	const container = document.createElement("main");
	container.innerHTML = server.stdout.toString().trim();
	document.body.append(container);
	return container;
}

async function expectCleanHydration(container: HTMLElement) {
	const problems: unknown[] = [];
	const root = await act(async () =>
		hydrateRoot(container, <Everything />, {
			onRecoverableError: (error) => problems.push(error),
			onUncaughtError: (error) => problems.push(error),
		}),
	);
	expect(problems).toEqual([]);
	return () => {
		act(() => root.unmount());
		container.remove();
	};
}

function swapLocaleData() {
	const restore = [Intl.DateTimeFormat, Intl.NumberFormat].map(
		({ prototype }) => {
			const known = Object.getOwnPropertyDescriptor(
				prototype,
				"format",
			) as PropertyDescriptor;
			Object.defineProperty(prototype, "format", {
				configurable: true,
				get() {
					const format = known.get?.call(this);
					return (value: number) => `${format(value)}\u00a0`;
				},
			});
			return () => Object.defineProperty(prototype, "format", known);
		},
	);
	return () => {
		for (const undo of restore) undo();
	};
}

test("every component renders without a DOM and hydrates cleanly", async () => {
	const container = renderOnServer();
	expect(
		container.querySelector("[role=checkbox]")?.getAttribute("aria-checked"),
	).toBe("mixed");
	await expectAccessible();
	const unmount = await expectCleanHydration(container);
	unmount();
});

test("server text stays when the browser formats dates and numbers differently", async () => {
	const container = renderOnServer();
	const heading = container.querySelector(".cv-timeline-heading")?.textContent;
	const restore = swapLocaleData();
	try {
		const unmount = await expectCleanHydration(container);
		expect(container.querySelector(".cv-timeline-heading")?.textContent).toBe(
			heading,
		);
		unmount();
	} finally {
		restore();
	}
});
