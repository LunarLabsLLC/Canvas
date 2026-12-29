import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

for (const path of new Bun.Glob("src/*/*/block.json").scanSync(".")) {
	const { html } = await Bun.file(path).json();
	if (!html) continue;
	const folder = path.slice(0, -"block.json".length);
	const { default: Block } = await import(`../${folder}index.tsx`);
	const markup = renderToStaticMarkup(createElement(Block)).replace(
		/><(?=(?:section|header|footer|nav|article|div|p|details|h[1-3]|li|ul|tr|dl|dt|dd|figure|fieldset|form|label)\b)/g,
		">\n<",
	);
	const file = Bun.file(`${folder}index.html`);
	if (process.argv.includes("--write")) await Bun.write(file, `${markup}\n`);
	else if ((await file.text()) !== `${markup}\n`)
		throw new Error(
			`Stale HTML in ${folder}. Run bun run html in packages/blocks.`,
		);
}
