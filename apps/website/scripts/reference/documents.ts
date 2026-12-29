import { fileURLToPath } from "node:url";
import { examples } from "../../src/lib/examples";
import { blockMarkdown } from "../../src/lib/markdown/block";
import { cssMarkdown } from "../../src/lib/markdown/css";
import { motionMarkdown } from "../../src/lib/markdown/motion";
import { htmlSource, reactMarkdown } from "../../src/lib/markdown/react";
import { effects } from "../../src/lib/motion";
import { mountCode } from "../../src/lib/motion/usage";
import type { Component } from "../../src/lib/react/types";
import type { Block } from "./blocks";
import { demoRoot } from "./build";

const read = (path: string) =>
	Bun.file(fileURLToPath(new URL(path, import.meta.url))).text();
const motionDemos = "../../src/components/motion/demos";
const blockRoot = "../../../../packages/blocks/src";

async function reactPage(component: Component) {
	const sources = component.examples.map(async ({ title, file }) => ({
		title,
		code: await Bun.file(`${demoRoot}/${file}.tsx`).text(),
	}));
	return [
		`/docs/react/${component.name}/`,
		reactMarkdown(component, await Promise.all(sources), htmlSource(component)),
	];
}

async function blockPage(block: Block) {
	const folder = `${blockRoot}/${block.category}/${block.slug}`;
	const [tsx, css, base, html, ...shared] = await Promise.all([
		read(`${folder}/index.tsx`),
		read(`${folder}/style.css`),
		read(`${blockRoot}/base.css`),
		block.html ? read(`${folder}/index.html`) : undefined,
		...block.shared.map((path) => read(`${blockRoot}/${path}`)),
	]);
	return [
		block.href,
		blockMarkdown(
			block,
			{ tsx, css, base, ...(html && { html }) },
			block.shared.map((path, index) => ({ path, code: shared[index] ?? "" })),
		),
	];
}

export async function buildDocuments(
	reference: Component[],
	blocks: Block[],
): Promise<Record<string, string>> {
	return Object.fromEntries(
		await Promise.all([
			...effects.map(async (effect) => [
				effect.href,
				motionMarkdown(
					effect,
					effect.background
						? mountCode(effect)
						: await read(`${motionDemos}/${effect.effect}.tsx`),
				),
			]),
			...reference.map(reactPage),
			...examples.map((example) => [example.href, cssMarkdown(example)]),
			...blocks.map(blockPage),
		]),
	);
}
