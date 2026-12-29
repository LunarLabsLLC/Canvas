import { isAbsolute, posix, relative, resolve } from "node:path";
import { transform } from "sucrase";
import { replaceImports } from "../../../registry/src/imports";
import type { RegistryFile } from "../../../registry/src/item";
import type { Project } from "../project/config";

const location = /^@(components|lib)\/(.+)$/;
const alias = /^@\/(components|lib)\/(.+)$/;

const split = (value: string, pattern: RegExp) => {
	const [, place, rest] = pattern.exec(value) ?? [];
	return place && rest
		? { place: place as "components" | "lib", rest }
		: undefined;
};

export const inProject = (root: string, path: string) => {
	const inside = relative(root, resolve(root, path));
	return !inside.startsWith("..") && !isAbsolute(inside);
};

function toJavaScript(path: string, source: string) {
	const { code } = transform(source, {
		transforms: ["typescript", "jsx"],
		jsxRuntime: "preserve",
		filePath: path,
	});
	return `${code
		.replace(/[ \t]+$/gm, "")
		.replace(/\n{3,}/g, "\n\n")
		.trim()}\n`;
}

export function renderFile(
	{ root, config }: Project,
	{ target, content }: RegistryFile,
) {
	const placed = split(target, location);
	if (!placed) throw new Error(`Unknown install path ${target}`);
	const source = /\.tsx?$/.test(target);
	const path = posix.join(config.directories[placed.place], placed.rest);
	if (!inProject(root, path)) throw new Error(`${path} is outside the project`);
	if (!source) return { path, content };

	const rewritten = replaceImports(content, (specifier) => {
		const imported = split(specifier, alias);
		if (!imported) return specifier;
		const { place, rest } = imported;
		if (config.aliases) return `${config.aliases[place]}/${rest}`;
		const step = posix.relative(
			posix.dirname(path),
			posix.join(config.directories[place], rest),
		);
		const relativePath = step.startsWith(".") ? step : `./${step}`;
		return config.framework === "html" && !config.typescript
			? `${relativePath}.js`
			: relativePath;
	});
	return config.typescript
		? { path, content: rewritten }
		: {
				path: path.replace(/\.ts(x?)$/, ".js$1"),
				content: toJavaScript(path, rewritten),
			};
}
