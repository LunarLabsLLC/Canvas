import { readdirSync, readFileSync } from "node:fs";

export function bundleLicenses(inputs: string[]) {
	const folders = new Map<string, string>();
	for (const path of inputs) {
		const folder = /.*node_modules\/((?:@[^/]+\/)?[^/]+)/.exec(path);
		if (folder?.[1]) folders.set(folder[1], folder[0]);
	}
	const texts = [...folders].sort().map(([name, folder]) => {
		const file = readdirSync(folder).find((name) => /^licen[cs]e/i.test(name));
		if (!file) throw new Error(`${folder} has no license file`);
		const text = readFileSync(`${folder}/${file}`, "utf8").trim();
		if (/GNU [A-Z ]*GENERAL PUBLIC|Mozilla Public License/i.test(text))
			throw new Error(`${name} can't be bundled under its license`);
		return `${name}\n\n${text}\n`;
	});
	return texts.join("\n\n");
}
