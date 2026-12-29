import { expect, test } from "bun:test";
import type { RegistryFile } from "../../../registry/src/item";
import { renderFile } from "../../src/files/render";
import type { Config } from "../../src/project/config";

const config: Config = {
	version: 1,
	framework: "vite-react",
	typescript: true,
	tailwind: null,
	packageManager: "npm",
	stylesheet: null,
	directories: { components: "src/components", lib: "src/shared/lib" },
	aliases: null,
};

const file: RegistryFile = {
	path: "dialog.tsx",
	type: "registry:ui",
	target: "@components/canvas/dialog.tsx",
	content: `"use client";

import type { ReactNode } from "react";
import { trap } from "@/lib/canvas/focus/trap";
import { cx } from '@/lib/canvas/props';
export { Button } from "@/components/canvas/button";

export interface DialogProps<Value extends string = string> {
	value?: Value;
	children?: ReactNode;
}

export function Dialog<Value extends string = string>({
	value,
	children,
}: DialogProps<Value>) {
	const lazy = () => import("@/lib/canvas/focus/trap");
	return (
		<div className={cx("cv-dialog", value as string)} onClick={lazy} {...trap}>
			{children}
		</div>
	);
}
`,
};

const render = (changes: Partial<Config>, source = file) =>
	renderFile({ root: "/project", config: { ...config, ...changes } }, source);

const imports = (content: string) =>
	[...content.matchAll(/(?:from |import\()["']([^"']+)/g)].map(
		([, specifier]) => specifier,
	);

test("writes relative imports without an alias", () => {
	const { path, content } = render({});
	expect(path).toBe("src/components/canvas/dialog.tsx");
	expect(imports(content)).toEqual([
		"react",
		"../../shared/lib/canvas/focus/trap",
		"../../shared/lib/canvas/props",
		"./button",
		"../../shared/lib/canvas/focus/trap",
	]);
});

test("rewrites imports to the project's aliases", () => {
	const aliases = { components: "~/components", lib: "$lib" };
	expect(imports(render({ aliases }).content)).toEqual([
		"react",
		"$lib/canvas/focus/trap",
		"$lib/canvas/props",
		"~/components/canvas/button",
		"$lib/canvas/focus/trap",
	]);
});

test("removes types for JavaScript projects and keeps the JSX", () => {
	const { path, content } = render({ typescript: false });
	expect(path).toBe("src/components/canvas/dialog.jsx");
	expect(content).toBe(`"use client";

import { trap } from "../../shared/lib/canvas/focus/trap";
import { cx } from '../../shared/lib/canvas/props';
export { Button } from "./button";

export function Dialog({
	value,
	children,
}) {
	const lazy = () => import("../../shared/lib/canvas/focus/trap");
	return (
		<div className={cx("cv-dialog", value )} onClick={lazy} {...trap}>
			{children}
		</div>
	);
}
`);
});

test("keeps styles and icons as they are", () => {
	const content = '@import "@/lib/canvas/x";\n';
	const sheet = { ...file, target: "@components/canvas/styles/a.css", content };
	expect(render({ typescript: false }, sheet)).toEqual({
		path: "src/components/canvas/styles/a.css",
		content,
	});
});

test("refuses to leave the project", () => {
	for (const components of ["..", "../shared", "src/../../other"])
		expect(() =>
			render({ directories: { ...config.directories, components } }),
		).toThrow("is outside the project");
});

test("keeps relative browser imports loadable for HTML projects", () => {
	const { content } = render(
		{ framework: "html", typescript: false },
		{
			...file,
			target: "@lib/canvas/motion/drag.ts",
			content: 'export { animate } from "@/lib/canvas/motion/animate";\n',
		},
	);
	expect(content).toContain('from "./animate.js"');
});
