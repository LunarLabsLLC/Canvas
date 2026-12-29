import { rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { writeRegistry } from "../../../packages/registry/src/generate";
import { studioComponents } from "../../playground/scripts/components";
import { effects } from "../src/lib/motion";
import { buildBlocks } from "./reference/blocks";
import { buildReference, demoRoot } from "./reference/build";
import { buildDocuments } from "./reference/documents";

const write = (name: string, value: unknown) =>
	Bun.write(
		new URL(`../src/generated/${name}.json`, import.meta.url),
		`${JSON.stringify(value, null, "\t")}\n`,
	);

const served = fileURLToPath(new URL("../public", import.meta.url));
await rm(`${served}/r`, { recursive: true, force: true });
const registry = await writeRegistry(`${served}/r`);
await Bun.write(
	`${served}/schema/canvas.json`,
	Bun.file(
		new URL("../../../packages/cli/schema/canvas.json", import.meta.url),
	),
);
const blocks = buildBlocks(registry);
await write("blocks", blocks);
const reference = await buildReference(undefined, registry);
await studioComponents(reference, demoRoot);
await write("reference", reference);
await write("documents", await buildDocuments(reference, blocks));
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

const files = [
	...new Set(reference.flatMap(({ examples }) => examples.map((e) => e.file))),
];
await Bun.write(
	new URL("../src/generated/ReactDemo.astro", import.meta.url),
	`---
${files.map((file, index) => `import Demo${index} from "../components/react/demos/${file}";`).join("\n")}
const { file } = Astro.props;
---
${files.map((file, index) => `{file === "${file}" && <Demo${index} client:load />}`).join("\n")}
`,
);
