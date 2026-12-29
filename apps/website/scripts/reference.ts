import { buildReference } from "./reference/build";

const reference = await buildReference();
await Bun.write(
	new URL("../src/generated/reference.json", import.meta.url),
	`${JSON.stringify(reference, null, "\t")}\n`,
);
console.log(`${reference.length} component pages`);
