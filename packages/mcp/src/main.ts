#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import manifest from "../package.json";
import type { Data } from "./data";
import { createServer } from "./server";

if (process.argv.includes("--version")) console.log(manifest.version);
else {
	const data: Data = JSON.parse(
		await readFile(new URL("data.json", import.meta.url), "utf8"),
	);
	serveStdio(() => createServer(data), {
		onerror: (error) => console.error(error.message),
	});
}
