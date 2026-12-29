import { Glob } from "bun";

export async function bundleLicenses(inputs: string[]) {
	const folders = inputs.flatMap(
		(path) => /.*node_modules\/(?:@[^/]+\/)?[^/]+/.exec(path)?.[0] ?? [],
	);
	const texts = [...new Set(folders)].sort().map(async (folder) => {
		const [file] = new Glob("LICENSE*").scanSync(folder);
		if (!file) throw new Error(`${folder} has no license file`);
		const name = folder.split("node_modules/").pop();
		return `${name}\n\n${(await Bun.file(`${folder}/${file}`).text()).trim()}\n`;
	});
	return (await Promise.all(texts)).join("\n\n");
}
