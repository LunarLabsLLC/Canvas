import { fileURLToPath } from "node:url";
import page from "./index.html";

const styles = fileURLToPath(import.meta.resolve("@lunarlabs/canvas-css"));

const { url } = Bun.serve({
	routes: {
		"/": page,
		"/canvas.css": () => new Response(Bun.file(styles)),
	},
});
console.log(`Component gallery at ${url}`);
