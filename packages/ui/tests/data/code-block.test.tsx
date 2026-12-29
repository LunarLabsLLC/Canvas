import { afterEach, expect, mock, spyOn, test } from "bun:test";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { highlight } from "../../gallery/highlight";
import { CodeBlock, type NamedCodeFile } from "../../src/data/code-block";
import { expectAccessible } from "../support/axe";

const files: NamedCodeFile[] = [
	{ filename: "server.ts", code: "const port = 80;\nserve(port);\n" },
	{ filename: "notes.md", code: "# Notes" },
];

const change = `--- a/server.ts
+++ b/server.ts
@@ -9,3 +9,4 @@ setup()
 const a = 1;
-serve(80);
+serve(port);
+log(port);

\\ No newline at end of file
`;

const lines = () =>
	[...document.querySelectorAll<HTMLElement>(".cv-code-line")].map((line) => [
		line.localName,
		line.dataset.gutter,
		line.textContent,
	]);
const copy = () => screen.getByRole("button", { name: "Copy code" });
const pasted = () => navigator.clipboard.readText();

afterEach(() => {
	mock.restore();
});

test("numbers and marked lines stay out of the text", async () => {
	render(
		<CodeBlock
			code={"one\r\ntwo\n\nfour\n"}
			lineNumbers
			highlightLines={[1, [3, 4]]}
		/>,
	);
	expect(lines()).toEqual([
		["mark", "1", "one\n"],
		["span", "2", "two\n"],
		["mark", "3", "\n"],
		["mark", "4", "four\n"],
	]);
	await expectAccessible();
});

test("a diff keeps both numbers, signs and hunk titles", async () => {
	render(<CodeBlock code={change} diff lineNumbers highlightLines={[9]} />);
	expect(lines()).toEqual([
		["span", "    ", "@@ -9,3 +9,4 @@ setup()\n"],
		["mark", " 9  ", "const a = 1;\n"],
		["del", "10 -", "serve(80);\n"],
		["ins", "10 +", "serve(port);\n"],
		["ins", "11 +", "log(port);\n"],
		["span", "12  ", "\n"],
	]);
	await userEvent.click(copy());
	expect(await pasted()).toBe("const a = 1;\nserve(port);\nlog(port);\n");
	await expectAccessible();
});

test("a diff without hunks starts at line 1 and works without numbers", () => {
	const { rerender } = render(<CodeBlock code={" a\n-b\n+c"} diff />);
	expect(lines().map(([, gutter]) => gutter)).toEqual([" ", "-", "+"]);
	rerender(<CodeBlock code={" a\n-b\n+c"} diff lineNumbers />);
	expect(lines().map(([, gutter]) => gutter)).toEqual(["1  ", "2 -", "2 +"]);
});

test("copy writes the source, says so and settles again", async () => {
	render(<CodeBlock code={"\tone\n"} />);
	await userEvent.tab();
	expect(document.activeElement).toBe(copy());
	await userEvent.keyboard("{Enter}");
	expect(await pasted()).toBe("\tone\n");
	const status = document.querySelector("[aria-live]");
	expect(status?.textContent).toBe("Copied");
	await waitFor(() => expect(status?.textContent).toBe(""), { timeout: 2500 });
});

test("a blocked clipboard selects the code instead", async () => {
	render(<CodeBlock code="secret" />);
	const user = userEvent.setup();
	spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("no"));
	await user.click(copy());
	expect(getSelection()?.toString().trim()).toBe("secret");
	expect(document.querySelector("[aria-live]")?.textContent).toBe(
		"Could not copy. The code is selected.",
	);
});

test("files are tabs, and copy follows the open one", async () => {
	const change = mock();
	render(
		<CodeBlock
			files={files}
			onFileChange={(name, { reason }) => change(name, reason)}
		/>,
	);
	expect(screen.getByRole("tablist", { name: "Files" })).toBeTruthy();
	await expectAccessible();
	await userEvent.tab();
	await userEvent.keyboard("{ArrowRight}");
	expect(change).toHaveBeenLastCalledWith("notes.md", "list-navigation");
	const panel = screen.getByRole("tabpanel", { name: "notes.md" });
	expect(panel.textContent).toBe("# Notes\n");
	expect(panel.hasAttribute("tabindex")).toBe(false);
	expect(screen.getByRole("region", { name: "notes.md" }).tabIndex).toBe(0);
	await userEvent.click(copy());
	expect(await pasted()).toBe("# Notes");
});

test("the open file and wrapping can be controlled", async () => {
	const wrapped = mock();
	const { rerender } = render(
		<CodeBlock
			files={files}
			file="notes.md"
			wrap={false}
			onWrapChange={(wrap) => wrapped(wrap)}
		/>,
	);
	await userEvent.click(screen.getByRole("tab", { name: "server.ts" }));
	expect(screen.getByRole("tabpanel", { name: "notes.md" })).toBeTruthy();
	const toggle = screen.getByRole("button", { name: "Wrap lines" });
	await userEvent.click(toggle);
	expect(wrapped).toHaveBeenCalledWith(true);
	expect(toggle.getAttribute("aria-pressed")).toBe("false");
	rerender(<CodeBlock files={files} defaultWrap file="server.ts" wrap />);
	expect(toggle.getAttribute("aria-pressed")).toBe("true");
	expect(toggle.closest(".cv-code")?.hasAttribute("data-wrap")).toBe(true);
	expect(screen.getByRole("tabpanel", { name: "server.ts" })).toBeTruthy();
});

test("wrapping toggles on its own, and only where there is a header", async () => {
	const { rerender } = render(<CodeBlock code="a" filename="a.txt" />);
	const toggle = screen.getByRole("button", { name: "Wrap lines" });
	await userEvent.click(toggle);
	expect(toggle.getAttribute("aria-pressed")).toBe("true");
	rerender(<CodeBlock code="a" />);
	expect(screen.queryByRole("button", { name: "Wrap lines" })).toBeNull();
});

test("code is plain until the highlighter answers, and old answers are dropped", async () => {
	const answers: ((tokens: { content: string; color: string }[][]) => void)[] =
		[];
	const slow = () =>
		new Promise<{ content: string; color: string }[][]>((done) => {
			answers.push(done);
		});
	const { rerender } = render(
		<CodeBlock code="old" language="ts" highlight={slow} />,
	);
	expect(lines()).toEqual([["span", undefined, "old\n"]]);
	rerender(<CodeBlock code="new" language="ts" highlight={slow} />);
	await act(async () => answers[0]?.([[{ content: "old", color: "red" }]]));
	expect(document.querySelector("code")?.textContent).toBe("new\n");
	await act(async () => answers[1]?.([[{ content: "new", color: "red" }]]));
	expect(document.querySelector("code span span")?.textContent).toBe("new");
});

test("ready tokens are in the server markup", () => {
	const html = renderToString(
		<CodeBlock
			code="let a"
			tokens={[
				[
					{ content: "let", color: "var(--cv-code-token-keyword)" },
					{ content: " a" },
				],
			]}
		/>,
	);
	expect(html).toContain(
		'<span style="color:var(--cv-code-token-keyword)">let</span>',
	);
});

test("Shiki tokens line up with a diff and use colors the styles define", async () => {
	render(
		<CodeBlock
			code={change}
			diff
			language="typescript"
			highlight={highlight}
		/>,
	);
	await waitFor(() =>
		expect(document.querySelector("ins span")).not.toBeNull(),
	);
	expect(lines().map(([, , text]) => text)).toEqual([
		"@@ -9,3 +9,4 @@ setup()\n",
		"const a = 1;\n",
		"serve(80);\n",
		"serve(port);\n",
		"log(port);\n",
		"\n",
	]);
	const styles = await Bun.file(
		new URL("../../../css/src/components/data/code.css", import.meta.url),
	).text();
	const samples = await Promise.all([
		highlight('// note\nconst re = "b" + f(x, 1) + /a/;', "typescript"),
		highlight("# note\ncd $HOME && ls -la 'a' | grep \"b\"", "bash"),
		highlight(".a { color: var(--b); margin: 1px }", "css"),
		highlight('{ "a": [1, true, null] }', "json"),
	]);
	const used = samples
		.flat(2)
		.map(({ color }) => color?.match(/^var\((--cv-code-[\w-]+)\)$/)?.[1]);
	expect(new Set(used).size).toBeGreaterThan(4);
	for (const name of new Set(used)) expect(styles).toContain(`${name}:`);
});
