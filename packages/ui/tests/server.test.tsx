import { expect, test } from "bun:test";
import { act } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { expectAccessible } from "./support/axe";
import { Everything } from "./support/everything";

test("every component renders without a DOM and hydrates cleanly", async () => {
	const server = Bun.spawnSync(
		["bun", `${import.meta.dir}/support/server.tsx`],
		{ cwd: `${import.meta.dir}/..` },
	);
	expect(server.stderr.toString()).toBe("");
	const container = document.createElement("main");
	container.innerHTML = server.stdout.toString().trim();
	document.body.append(container);
	expect(
		container.querySelector("[role=checkbox]")?.getAttribute("aria-checked"),
	).toBe("mixed");
	await expectAccessible();

	const problems: unknown[] = [];
	const root = await act(async () =>
		hydrateRoot(container, <Everything />, {
			onRecoverableError: (error) => problems.push(error),
			onUncaughtError: (error) => problems.push(error),
		}),
	);
	expect(problems).toEqual([]);
	act(() => root.unmount());
	container.remove();
});
