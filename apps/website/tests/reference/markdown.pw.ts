import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const dist = new URL("../../dist/", import.meta.url);
const files = readdirSync(dist, { encoding: "utf8", recursive: true });
const read = (path: string) => readFileSync(new URL(path, dist), "utf8");
const markdown = files.filter((file) => file.endsWith(".md")).sort();
const documented = files
	.filter((file) =>
		/^(docs|motion|blocks\/(?!preview\/)[^/]+)\/(.+\/)?index\.html$/.test(file),
	)
	.map((file) => file.replace(/\/index\.html$/, ".md"))
	.sort();

test("every docs page and block has a Markdown version", () => {
	expect(documented.length).toBeGreaterThan(0);
	expect(markdown).toEqual(documented);
});

test("Markdown carries the headings, code and tables of its page", async ({
	page,
}) => {
	test.setTimeout(120_000);
	await page.goto("/docs/");
	for (const file of markdown) {
		const shown = await page.evaluate(
			(html) => {
				const main = new DOMParser()
					.parseFromString(html, "text/html")
					.querySelector("main");
				for (const live of main?.querySelectorAll(".stage, [data-live]") ?? [])
					live.remove();
				const texts = (selector: string) =>
					Array.from(
						main?.querySelectorAll(selector) ?? [],
						({ textContent }) => textContent?.trim() ?? "",
					);
				return {
					title: texts("h1"),
					sections: texts("h2"),
					code: [...texts("pre"), ...texts("table code")],
				};
			},
			read(file.replace(/\.md$/, "/index.html")),
		);
		const text = read(file);
		const prose = text.replaceAll(/^( *)```.*?^\1```$/gms, "");
		const headings = (level: string) =>
			prose
				.split("\n")
				.filter((line) => line.startsWith(`${level} `))
				.map((line) => line.slice(level.length + 1));
		const withoutPreview = (names: string[]) =>
			names.filter((name) => name !== "Preview");

		expect(headings("#")[0]?.replace(/ for React$/, ""), file).toBe(
			shown.title[0],
		);
		expect(withoutPreview(headings("##")), file).toEqual(
			withoutPreview(shown.sections),
		);
		const plain = text.replaceAll("\\|", "|");
		for (const code of shown.code) expect(plain, file).toContain(code);
	}
});

test("llms files cover every Markdown page", async ({ request }) => {
	const links = Array.from(
		read("llms.txt").matchAll(/^- \[.+?\]\((\S+?)\)/gm),
		([, url = ""]) => new URL(url),
	);
	const local = links
		.filter(({ host }) => host !== "github.com")
		.map(({ pathname }) => pathname);
	expect(
		local
			.filter((path) => path.endsWith(".md"))
			.map((path) => path.slice(1))
			.sort(),
	).toEqual(markdown);
	for (const path of local)
		expect((await request.get(path)).status(), path).toBe(200);

	const full = read("llms-full.txt");
	for (const file of markdown)
		expect(full.includes(`/${file}\n\n${read(file)}`), file).toBe(true);
});
