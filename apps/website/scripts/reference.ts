import { rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { writeRegistry } from "../../../packages/registry/src/generate";
import { studioComponents } from "../../playground/scripts/components";
import { effects } from "../src/lib/motion";
import { buildReference, closure, demoRoot } from "./reference/build";

const served = fileURLToPath(new URL("../public", import.meta.url));
await rm(`${served}/r`, { recursive: true, force: true });
const registry = await writeRegistry(`${served}/r`);
await Bun.write(
	`${served}/schema/canvas.json`,
	Bun.file(
		new URL("../../../packages/cli/schema/canvas.json", import.meta.url),
	),
);
const byName = new Map(registry.map((item) => [item.name, item]));
const blocks = registry
	.filter((item) => item.name.startsWith("block/"))
	.map((item) => {
		const slug = item.name.slice(6);
		const [category, section] = item.categories;
		const required = closure(item, byName);
		const shared = required
			.filter((dep) => dep.meta.type === "lib")
			.flatMap((dep) => dep.files.map((file) => file.path))
			.filter((path) => /^packages\/blocks\/src\/[^/]+\/[^/]+$/.test(path))
			.map((path) => path.slice("packages/blocks/src/".length));
		const dependencies = required
			.filter((dep) => dep.meta.type === "ui")
			.map((dep) => dep.name)
			.sort();
		return {
			slug,
			category,
			section,
			title: item.title,
			description: item.description,
			accessibility: item.meta.accessibility,
			shared,
			dependencies,
			html: byName.has(`html/${slug}`),
			href: `/blocks/${slug}/`,
		};
	});
await Bun.write(
	new URL("../src/generated/blocks.json", import.meta.url),
	JSON.stringify(blocks, null, "\t"),
);
const reference = await buildReference(undefined, registry);
await studioComponents(reference, demoRoot);
await Bun.write(
	new URL("../src/generated/reference.json", import.meta.url),
	`${JSON.stringify(reference, null, "\t")}\n`,
);
console.log(`${reference.length} component pages`);

const demos = effects.filter((e) => !e.background).map((e) => e.effect);
const imports = demos.map(
	(name, index) =>
		`import Demo${index} from "../components/motion/demos/${name}";`,
);
const items = demos.map((name, index) => `"${name}":Demo${index}`);
await Bun.write(
	new URL("../src/generated/motion-demos.ts", import.meta.url),
	`${imports.join("\n")}\nexport const motionDemos={${items.join(",")}};\n`,
);
