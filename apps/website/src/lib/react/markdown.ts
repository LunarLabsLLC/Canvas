import type { Component, Prop } from "./types";

export const cli = (name: string) => `canvas init\ncanvas add ${name}`;

export const cliNote =
	"The canvas CLI isn't on npm yet. Build it from the Canvas repository with `bun run build`, then run `node <path-to-canvas>/packages/cli/dist/canvas.js` wherever this page says `canvas`.";

export const importLine = ({ name, parts }: Component) =>
	`import {\n${parts.map((part) => `\t${part.name},`).join("\n")}\n} from "@/components/canvas/${name}";`;

const cell = (text: string) => text.replaceAll("|", "\\|");

const table = (head: string[], rows: string[][]) =>
	[head, head.map(() => "---"), ...rows]
		.map((row) => `| ${row.map(cell).join(" | ")} |`)
		.join("\n");

const propRow = (prop: Prop) => [
	`\`${prop.name}\`${prop.required ? " (required)" : ""}`,
	`\`${prop.type}\``,
	prop.default === undefined ? "" : `\`${prop.default}\``,
	prop.description,
];

const fence = (language: string, code: string) =>
	`\`\`\`${language}\n${code.trim()}\n\`\`\``;

export function markdown(
	component: Component,
	examples: { title: string; code: string }[],
	html?: string,
) {
	const { title, description, name, usage, parts, keyboard } = component;
	return [
		`# ${title} for React`,
		description,
		...examples.flatMap((example) => [
			`## ${example.title}`,
			fence("tsx", example.code),
		]),
		...(html ? ["## HTML and CSS", fence("html", html)] : []),
		...(usage ? ["## Usage", usage] : []),
		"## Installation",
		fence("sh", cli(name)),
		cliNote,
		fence("tsx", importLine(component)),
		`npm dependencies: ${component.dependencies.join(", ")}`,
		"## Props",
		...parts.flatMap((part) => [
			`### ${part.name}`,
			...(part.props.length > 0
				? [
						table(
							["Prop", "Type", "Default", "Description"],
							part.props.map(propRow),
						),
					]
				: []),
			...(part.native ? [part.native] : []),
		]),
		"## Keyboard",
		keyboard.length > 0
			? table(["Keys", "Action"], keyboard)
			: `${title} adds no keyboard behaviour of its own.`,
		"## Accessibility",
		component.accessibility.map((note) => `- ${note}`).join("\n"),
		...(component.pattern
			? [`Pattern: [${component.pattern.name}](${component.pattern.url})`]
			: []),
	].join("\n\n");
}
