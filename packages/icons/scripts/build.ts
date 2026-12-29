import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { names, prepare, styles } from "./catalog";

const icons: Record<string, Record<string, string>> = {};
const sprites = new Map<string, string[]>();
const exports: string[] = [];
const declarations: string[] = [];
const manifest = [];

mkdirSync("dist/react", { recursive: true });
copyFileSync("../../LICENSE", "dist/LICENSE");
for (const style of styles) {
	mkdirSync(`dist/${style}`, { recursive: true });
	sprites.set(style, []);
}

for (const name of names) {
	const { category, tags, aliases } = JSON.parse(
		readFileSync(`src/meta/${name}.json`, "utf8"),
	);
	manifest.push({ name, category, tags, aliases, styles });
	const variants: Record<string, string> = {};
	const drawings: Record<string, Record<string, string>[]> = {};
	for (const style of styles) {
		const file = `${style}/${name}.svg`;
		const { data, layers } = prepare(
			readFileSync(`src/svg/${file}`, "utf8"),
			file,
		);
		writeFileSync(`dist/${file}`, data);
		variants[style] = data;
		drawings[style] = layers;
		sprites
			.get(style)
			?.push(
				data
					.replace(/^<svg /, `<symbol id="${name}" `)
					.replace("</svg>", "</symbol>"),
			);
	}
	icons[name] = variants;
	const component = name.replace(/(^|-)([a-z])/g, (_, __, letter) =>
		letter.toUpperCase(),
	);
	writeFileSync(
		`dist/react/${name}.js`,
		`import {renderIcon} from "../render-icon.js";\nconst drawings = ${JSON.stringify(drawings)};\nexport function ${component}(props) { return renderIcon(drawings,props); }\n`,
	);
	exports.push(`export {${component}} from "./react/${name}.js";`);
	declarations.push(
		`export declare function ${component}(props: IconProps): ReturnType<typeof renderIcon>;`,
	);
}

for (const [style, symbols] of sprites) {
	writeFileSync(
		`dist/${style}.svg`,
		`<svg xmlns="http://www.w3.org/2000/svg">${symbols.join("")}</svg>`,
	);
}

writeFileSync("dist/manifest.json", `${JSON.stringify(manifest, null, 2)}\n`);
writeFileSync(
	"dist/index.js",
	`export const icons = ${JSON.stringify(icons)};\nexport const styles = ${JSON.stringify(styles)};\n`,
);
writeFileSync(
	"dist/index.d.ts",
	`export type IconName = ${names.map((name) => JSON.stringify(name)).join(" | ")};
export declare const styles: readonly ${JSON.stringify(styles)};
export type IconVariant = typeof styles[number];
export declare const icons: Record<IconName,Record<IconVariant,string>>;
`,
);
writeFileSync("dist/react.js", `${exports.join("\n")}\n`);
writeFileSync(
	"dist/react.d.ts",
	`import type {IconProps,renderIcon} from "./render-icon.js";
export type {IconProps} from "./render-icon.js";
${declarations.join("\n")}
`,
);
