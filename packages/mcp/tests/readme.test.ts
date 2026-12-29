import { expect, test } from "bun:test";
import { iconStyles } from "../src/data";
import { connect } from "./support";

test("the README lists every tool and icon style", async () => {
	const readme = await Bun.file(
		new URL("../README.md", import.meta.url),
	).text();
	const { tools } = await (await connect()).listTools();
	const rows = [...readme.matchAll(/^\| `(\w+)`/gm)].map(([, name]) => name);
	expect(rows).toEqual(tools.map(({ name }) => name));
	for (const style of iconStyles) expect(readme).toContain(`\`${style}\``);
});
