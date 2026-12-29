import { expect } from "bun:test";
import axe from "axe-core";

export async function expectAccessible(element: Element = document.body) {
	const { violations } = await axe.run(element, {
		rules: {
			"color-contrast": { enabled: false },
			region: { enabled: false },
		},
	});
	expect(
		violations.map(({ id, nodes }) => [id, nodes.map((node) => node.html)]),
	).toEqual([]);
}
