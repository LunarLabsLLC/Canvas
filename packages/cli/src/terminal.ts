import { createInterface } from "node:readline/promises";
import { styleText } from "node:util";
import { createTwoFilesPatch } from "diff";
import type { Change } from "./files/plan";

export const interactive = () =>
	Boolean(process.stdin.isTTY && process.stdout.isTTY);

export const print = (text = "") => console.log(text);
const paint = (style: Parameters<typeof styleText>[0], text: string) =>
	process.stdout.isTTY && !process.env.NO_COLOR ? styleText(style, text) : text;

export const bold = (text: string) => paint("bold", text);
export const dim = (text: string) => paint("dim", text);

export async function ask(question: string) {
	const terminal = createInterface({
		input: process.stdin,
		output: process.stdout,
	});
	try {
		return (await terminal.question(question)).trim().toLowerCase();
	} finally {
		terminal.close();
	}
}

export async function confirm(question: string) {
	const answer = await ask(`${question} [Y/n] `);
	return answer === "" || answer === "y" || answer === "yes";
}

const lineStyles = { "+": "green", "-": "red", "@": "cyan" } as const;

export const patch = ({ path, current, incoming }: Change) =>
	createTwoFilesPatch(path, path, current, incoming, "yours", "registry")
		.split("\n")
		.slice(1)
		.map((line) => {
			const style = lineStyles[line[0] as keyof typeof lineStyles];
			return style ? paint(style, line) : line;
		})
		.join("\n");
