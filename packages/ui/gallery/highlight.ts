import { createCssVariablesTheme, createHighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import type { CodeHighlighter } from "../src/index.js";

const languages = {
	bash: () => import("shiki/langs/bash.mjs"),
	css: () => import("shiki/langs/css.mjs"),
	json: () => import("shiki/langs/json.mjs"),
	tsx: () => import("shiki/langs/tsx.mjs"),
	typescript: () => import("shiki/langs/typescript.mjs"),
};

const highlighter = createHighlighterCore({
	themes: [
		createCssVariablesTheme({ name: "canvas", variablePrefix: "--cv-code-" }),
	],
	langs: [],
	engine: createJavaScriptRegexEngine(),
});

export const highlight: CodeHighlighter = async (code, language) => {
	const shiki = await highlighter;
	await shiki.loadLanguage(languages[language as keyof typeof languages]);
	return shiki.codeToTokens(code, { lang: language, theme: "canvas" }).tokens;
};
