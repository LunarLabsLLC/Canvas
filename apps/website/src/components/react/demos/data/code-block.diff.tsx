import { CodeBlock } from "@lunarlabs/canvas-ui";

const change = `@@ -3,4 +3,5 @@
 serve({
-	port: 8080,
+	port: Number(process.env.PORT ?? 8080),
+	idleTimeout: 30,
 	fetch: () => new Response("ok"),
 });
`;

export default function Demo() {
	return <CodeBlock filename="server.ts" code={change} diff lineNumbers />;
}
