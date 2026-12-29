import { examples } from "../examples";
import type { Component, Prop } from "../react/types";
import { fence, list, table } from "./format";
import { cli, cliNote } from "./install";

export const importLine = ({ name, parts }: Component) =>
	`import {\n${parts.map((part) => `\t${part.name},`).join("\n")}\n} from "@/components/canvas/${name}";`;

export function htmlSource({ name, html, styles }: Component) {
	if (!html) return;
	const css = examples.find(({ href }) => href === `/docs/css/${html}/`);
	if (!css) throw new Error(`${name} names a missing CSS reference ${html}`);
	const item = `css/${html}`;
	if (!styles.includes(item)) throw new Error(`${name} does not use ${item}`);
	return { ...css, item };
}

const propRow = (prop: Prop) => [
	`\`${prop.name}\`${prop.required ? " (required)" : ""}`,
	`\`${prop.type}\``,
	prop.default === undefined ? "" : `\`${prop.default}\``,
	prop.description,
];

export const propsTable = (props: Prop[]) =>
	table(["Prop", "Type", "Default", "Description"], props.map(propRow));

export function reactMarkdown(
	component: Component,
	[preview, ...variants]: { title: string; code: string }[],
	html?: { code: string; item: string },
) {
	const { title, description, name, usage, parts, keyboard } = component;
	return [
		`# ${title} for React`,
		description,
		"## Preview",
		fence("tsx", preview?.code ?? ""),
		...(html
			? [
					"### HTML and CSS",
					fence("html", html.code),
					`Add its styles with \`canvas add ${html.item}\`.`,
				]
			: []),
		...(variants.length > 0 ? ["## Variants"] : []),
		...variants.flatMap((example) => [
			`### ${example.title}`,
			fence("tsx", example.code),
		]),
		"## Installation",
		fence("sh", cli(name)),
		cliNote,
		fence("tsx", importLine(component)),
		"The examples import from `@lunarlabs/canvas-ui`, the workspace package in the repository.",
		`npm dependencies: ${component.dependencies.join(", ")}`,
		...(usage ? [usage] : []),
		"## Props",
		...parts.flatMap((part) => [
			`### ${part.name}`,
			...(part.props.length > 0 ? [propsTable(part.props)] : []),
			...(part.native ? [part.native.replace(/<\w+>/, "`$&`")] : []),
			...(part.props.length === 0 && !part.native ? ["Takes no props."] : []),
		]),
		"## Keyboard",
		keyboard.length > 0
			? table(["Keys", "Action"], keyboard)
			: `${title} adds no keyboard behaviour of its own.`,
		"## Accessibility",
		list(component.accessibility),
		...(component.pattern
			? [`Pattern: [${component.pattern.name}](${component.pattern.url})`]
			: []),
	].join("\n\n");
}
