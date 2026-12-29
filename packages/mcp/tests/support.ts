import { Client, InMemoryTransport } from "@modelcontextprotocol/client";
import { buildData } from "../scripts/data";
import { createServer } from "../src/server";

export const data = await buildData();

export async function connect() {
	const [near, far] = InMemoryTransport.createLinkedPair();
	const client = new Client({ name: "test", version: "1.0.0" });
	await createServer(data).connect(far);
	await client.connect(near);
	return client;
}

export const textsOf = (result: { content: { type: string }[] }) =>
	result.content.map((part) => (part as { text?: string }).text ?? "");
