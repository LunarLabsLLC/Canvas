import { posix } from "node:path";
import type { RegistryIndex } from "../../../registry/src/item";
import type { Config } from "../project/config";
import type { Lock } from "../project/lock";

const managed = /^@import "\.\/styles\/[^"]+";$/;

export const entryPath = ({ directories }: Config) =>
	posix.join(directories.components, "canvas/canvas.css");

export function entryCss(
	existing: string,
	config: Config,
	lock: Lock,
	index: RegistryIndex,
): string {
	const folder = posix.dirname(entryPath(config));
	const sheets = index.items
		.filter(({ name, meta }) => name in lock.items && meta.type !== "icon")
		.map(({ name, categories }) => ({
			name,
			order: `${categories[0]}/${name}`,
		}))
		.sort((a, b) => (a.order < b.order ? -1 : 1))
		.flatMap(({ name }) => Object.keys(lock.items[name]?.files ?? {}))
		.filter((path) => path.endsWith(".css"))
		.map((path) => `@import "./${posix.relative(folder, path)}";\n`);
	const own = existing
		.split("\n")
		.filter((line) => !managed.test(line.trim()))
		.join("\n")
		.trim();
	return `${sheets.join("")}${own ? `\n${own}\n` : ""}`;
}

export const importsEntry = (css: string) =>
	/@import\s+(?:url\()?["'][^"']*canvas\/canvas\.css["']/.test(css);

export function linkEntry(css: string, stylesheet: string, config: Config) {
	if (importsEntry(css)) return css;
	const step = posix.relative(posix.dirname(stylesheet), entryPath(config));
	const link = `@import "${step.startsWith(".") ? step : `./${step}`}";\n`;
	switch (config.tailwind) {
		case 4:
			return `@layer theme, base, canvas, components, utilities;\n${link}${css}`;
		case 3:
			return `@layer tailwind-base, canvas;\n${link}${css.replace(
				/^@tailwind base;/m,
				"@layer tailwind-base {\n\t@tailwind base;\n}",
			)}`;
		default:
			return `${link}${css}`;
	}
}
