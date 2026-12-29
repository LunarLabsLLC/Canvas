import { expect, test } from "bun:test";
import { tools as documented } from "../../../apps/website/src/lib/ai";
import { iconStyles } from "../src/data";
import { connect } from "./support";

test("the README and the website list every tool and icon style", async () => {
	const readme = await Bun.file(
		new URL("../README.md", import.meta.url),
	).text();
	const { tools } = await (await connect()).listTools();
	const names = tools.map(({ name }) => name);
	expect([...readme.matchAll(/^\| `(\w+)`/gm)].map(([, name]) => name)).toEqual(
		names,
	);
	expect(documented.map(({ name }) => name)).toEqual(names);
	for (const style of iconStyles) expect(readme).toContain(`\`${style}\``);
	expect(iconStyles).toHaveLength(5);
});
