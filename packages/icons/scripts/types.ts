import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { componentName, names, styles } from "./catalog";

const manifest = names.map((name) => {
	const { category, tags, aliases } = JSON.parse(
		readFileSync(`src/meta/${name}.json`, "utf8"),
	);
	return { name, category, tags, aliases, styles };
});

mkdirSync("dist", { recursive: true });
writeFileSync("dist/manifest.json", `${JSON.stringify(manifest, null, 2)}\n`);
writeFileSync(
	"dist/index.d.ts",
	`export type IconName = ${names.map((name) => JSON.stringify(name)).join(" | ")};
export declare const styles: readonly ${JSON.stringify(styles)};
export type IconVariant = typeof styles[number];
export declare const icons: Record<IconName,Record<IconVariant,string>>;
`,
);
writeFileSync(
	"dist/react.d.ts",
	`import type {IconProps,renderIcon} from "./render-icon.js";
export type {IconProps} from "./render-icon.js";
${names.map((name) => `export declare function ${componentName(name)}(props: IconProps): ReturnType<typeof renderIcon>;`).join("\n")}
`,
);
