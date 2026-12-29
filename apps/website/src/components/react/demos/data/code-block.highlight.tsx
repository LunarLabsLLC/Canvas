import { CodeBlock, type CodeHighlighter } from "@lunarlabs/canvas-ui";

async function load() {
	const [core, engine, typescript] = await Promise.all([
		import("shiki/core"),
		import("shiki/engine/javascript"),
		import("shiki/langs/typescript.mjs"),
	]);
	return core.createHighlighterCore({
		engine: engine.createJavaScriptRegexEngine(),
		langs: [typescript],
		themes: [
			core.createCssVariablesTheme({
				name: "canvas",
				variablePrefix: "--cv-code-",
			}),
		],
	});
}

let shiki: ReturnType<typeof load> | undefined;

const highlight: CodeHighlighter = async (code, language) => {
	shiki ??= load();
	const highlighter = await shiki;
	return highlighter.codeToTokens(code, { lang: language, theme: "canvas" })
		.tokens;
};

export default function Demo() {
	return (
		<CodeBlock
			filename="limit.ts"
			language="typescript"
			code={
				"const limit = 100;\n\nexport const over = (count: number) => count > limit;"
			}
			highlight={highlight}
		/>
	);
}
