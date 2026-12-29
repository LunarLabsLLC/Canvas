import { CodeBlock } from "@lunarlabs/canvas-ui";

const source = `import { serve } from "bun";

const port = Number(process.env.PORT ?? 8080);

serve({
	port,
	fetch: () => new Response("ok"),
});
`;

export default function Demo() {
	return (
		<CodeBlock
			filename="server.ts"
			code={source}
			lineNumbers
			highlightLines={[3, [5, 8]]}
		/>
	);
}
