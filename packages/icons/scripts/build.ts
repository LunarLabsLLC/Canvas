import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { componentName, names, prepare, styles } from "./catalog";

const icons: Record<string, Record<string, string>> = {};
const sprites = new Map<string, string[]>();
const exports: string[] = [];

mkdirSync("dist/react", { recursive: true });
copyFileSync("../../LICENSE", "dist/LICENSE");
for (const style of styles) {
	mkdirSync(`dist/${style}`, { recursive: true });
	sprites.set(style, []);
}

for (const name of names) {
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
	const component = componentName(name);
	writeFileSync(
		`dist/react/${name}.js`,
		`import {renderIcon} from "../render-icon.js";\nconst drawings = ${JSON.stringify(drawings)};\nexport function ${component}(props) { return renderIcon(drawings,props); }\n`,
	);
	exports.push(`export {${component}} from "./react/${name}.js";`);
}

for (const [style, symbols] of sprites) {
	writeFileSync(
		`dist/${style}.svg`,
		`<svg xmlns="http://www.w3.org/2000/svg">${symbols.join("")}</svg>`,
	);
}

writeFileSync(
	"dist/index.js",
	`export const icons = ${JSON.stringify(icons)};\nexport const styles = ${JSON.stringify(styles)};\n`,
);
writeFileSync("dist/react.js", `${exports.join("\n")}\n`);
