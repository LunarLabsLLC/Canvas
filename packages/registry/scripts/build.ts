import { rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { writeRegistry } from "../src/generate";

const root = new URL("../", import.meta.url);
const dist = fileURLToPath(new URL("dist", root));

await rm(dist, { recursive: true, force: true });
const items = await writeRegistry(`${dist}/registry`);
await Bun.write(`${dist}/LICENSE`, Bun.file(new URL("../../LICENSE", root)));
console.log(`${items.length} registry items`);
