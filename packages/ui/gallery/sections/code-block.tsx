import {
	CodeBlock,
	type CodeHighlighter,
	Grid,
	type NamedCodeFile,
	Stack,
} from "../../src/index.js";

const highlight: CodeHighlighter = (code, language) =>
	import("../highlight.js").then((module) => module.highlight(code, language));

const server = `import { serve } from "bun";
import { cache } from "./lib/cache";

const limit = 100;

// Answers health checks and proxies everything else
export const server = serve({
	port: Number(process.env.PORT ?? 8080),
	async fetch(request) {
		const { pathname } = new URL(request.url);
		if (pathname === "/healthz") return new Response("ok");
		return cache.get(pathname, { limit }) ?? new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });
	},
});
`;

const change = `--- a/src/server.ts
+++ b/src/server.ts
@@ -6,5 +6,6 @@ const limit = 100;
 // Answers health checks and proxies everything else
 export const server = serve({
-	port: 8080,
+	port: Number(process.env.PORT ?? 8080),
+	idleTimeout: 30,
 	async fetch(request) {
 		const { pathname } = new URL(request.url);
`;

const files: NamedCodeFile[] = [
	{
		filename: "server.ts",
		language: "typescript",
		code: server,
		highlightLines: [8, [11, 12]],
	},
	{
		filename: "package.json",
		language: "json",
		code: '{\n\t"name": "edge-router",\n\t"private": true,\n\t"version": "2.4.0"\n}\n',
	},
	{
		filename: "theme.css",
		language: "css",
		code: ".status {\n\tcolor: var(--cv-color-success-fg);\n\tpadding: 4px 8px;\n}\n",
	},
];

export const Snippets = () => (
	<Stack gap={6}>
		<CodeBlock files={files} highlight={highlight} lineNumbers />
		<Grid columns={2} gap={6}>
			<CodeBlock
				filename="src/server.ts"
				language="typescript"
				code={change}
				diff
				highlight={highlight}
				lineNumbers
			/>
			<Stack gap={6}>
				<CodeBlock
					language="bash"
					code='canvas add code-block --dir "src/components"'
					highlight={highlight}
				/>
				<CodeBlock
					filename="build.log"
					defaultWrap
					lineNumbers
					code={
						"09:41:52 Building edge-router\n09:42:10 Uploaded 14 files to fra-1, ams-2 and lhr-1 in 3.2 seconds without errors or retries\n09:42:18 Live\n"
					}
				/>
			</Stack>
		</Grid>
	</Stack>
);
