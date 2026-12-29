import { expect, test } from "bun:test";
import { rmSync } from "node:fs";
import { html, next } from "../support/fixtures";
import {
	canvas,
	canvasRegistry,
	project,
	read,
	writeFiles,
} from "../support/project";

const from = ["--registry", canvasRegistry];

test("list and search work before init and filter by type and category", async () => {
	const root = project(html);
	const all = await canvas(root, "list", ...from);
	expect(all.out).toMatch(/^Components\n {2}alert-dialog/);
	expect(all.out).toContain("theme/oled");
	expect(all.out).toContain("motion/spring");
	expect(all.out).not.toContain("lib/props");
	expect((await canvas(root, "list", "--type", "lib", ...from)).out).toContain(
		"lib/props",
	);
	const forms = await canvas(
		root,
		"list",
		"--type",
		"ui",
		"--category",
		"forms",
		...from,
	);
	expect(forms.out).toContain("checkbox");
	expect(forms.out).not.toMatch(/^ {2}(alert-)?dialog /m);
	const found = await canvas(root, "search", "one-time", "code", ...from);
	expect(found.out).toContain("otp-input");
	expect((await canvas(root, "search", "zebra", ...from)).code).toBe(1);
	expect((await canvas(root, "list", "--type", "widget", ...from)).error).toBe(
		'Unknown type "widget". Use ui, block, hook, css, icon, motion, theme, lib.\n',
	);
});

test("list marks installed items", async () => {
	const root = project(html);
	await canvas(root, "init", "--yes", ...from);
	await canvas(root, "add", "css/kbd");
	expect((await canvas(root, "list")).out).toMatch(/css\/kbd .*\(installed\)/);
});

test("doctor passes on a healthy project and names each problem", async () => {
	const root = project(next);
	await canvas(root, "init", "--yes", ...from);
	await canvas(root, "add", "css/kbd", "badge");
	const healthy = await canvas(root, "doctor");
	expect(healthy.out).toBe("No problems found.\n");
	expect(healthy.code).toBe(0);

	const config = JSON.parse(await read(root, "canvas.json"));
	config.tailwind = 3;
	config.aliases.lib = "@/shared";
	writeFiles(root, {
		"canvas.json": JSON.stringify(config),
		"app/globals.css": '@import "tailwindcss";\n',
	});
	rmSync(`${root}/components/canvas/badge.tsx`);
	const { code, error } = await canvas(root, "doctor");
	expect(code).toBe(1);
	expect(error.trim().split("\n")).toEqual([
		"canvas.json: tailwind is 3, but the project uses 4",
		"canvas.json: aliases.lib is @/shared, but lib resolves to @/lib",
		"app/globals.css does not import components/canvas/canvas.css",
		"components/canvas/badge.tsx from badge is missing",
	]);
});

test("help, version and mistakes", async () => {
	const root = project(html);
	expect((await canvas(root)).out).toContain("update [items...]");
	expect((await canvas(root, "add", "--help")).out).toContain("--dry-run");
	expect((await canvas(root, "--version")).out).toMatch(/^\d+\.\d+\.\d+/);
	expect((await canvas(root, "instal")).error).toContain(
		"Unknown command instal",
	);
	expect((await canvas(root, "add", "button")).error).toContain(
		"Run canvas init first",
	);
	expect((await canvas(root, "list", "--force")).code).toBe(1);
});
