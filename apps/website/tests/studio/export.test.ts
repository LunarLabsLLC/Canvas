import { expect, test } from "bun:test";
import { catalog } from "../../../playground/src/config/catalog";
import "../../../playground/src/config/motion";
import { select } from "../../../playground/src/config/share";
import { componentSource } from "../../../playground/src/export/source/component";
import { motionSource } from "../../../playground/src/export/source/motion";
import { themed } from "../../../playground/src/export/source/theme";

test("exports the configured labels, typed props and theme", async () => {
	const config = select("Components", "button");
	config.values["Button.children"] = "Schedule";
	config.values["Button.variant"] = "secondary";
	config.theme = { name: "custom", radiusScale: 2 };
	const source = componentSource(
		await Bun.file("src/generated/studio/button.tsx").text(),
		config.values,
	);
	expect(source).toContain('variant="secondary"');
	expect(source).toContain('{"Schedule"}');
	expect(source).not.toContain("values[");
	expect(themed(source, config, "react")).toContain("--cv-radius-md");
	expect(themed("<button></button>", config, "html")).toContain(
		'data-theme="light"',
	);
});

test("resolves all generated expressions without importing Studio", async () => {
	for (const { name } of catalog.Components) {
		const config = select("Components", name);
		const template = await Bun.file(`src/generated/studio/${name}.tsx`).text();
		const source = componentSource(template, config.values);
		expect(source).toContain("function Demo()");
		expect(source).not.toContain("values[");
	}
	const config = select("Motion", "particle-field");
	config.values.count = 240;
	config.values.reduced = true;
	const source = motionSource(
		await Bun.file("src/components/motion/Background.tsx").text(),
		"",
		config,
	);
	expect(source).toContain('name="particleField"');
	expect(source).toContain('reducedMotion="always"');
	expect(source).toContain("count={240}");
	expect(source).not.toContain("../../lib");
});
