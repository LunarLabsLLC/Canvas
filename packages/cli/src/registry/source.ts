import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import Ajv from "ajv";
import indexSchema from "../../../registry/schema/index.json";
import itemSchema from "../../../registry/schema/item.json";
import {
	namespace,
	type RegistryIndex,
	type RegistryItem,
} from "../../../registry/src/item";
import type { Project } from "../project/config";

export interface Source {
	index(): Promise<RegistryIndex>;
	item(name: string): Promise<RegistryItem>;
}

const ajv = new Ajv();
const validIndex = ajv.compile<RegistryIndex>(indexSchema);
const validItem = ajv.compile<RegistryItem>(itemSchema);

const maxSize = 8_000_000;

async function download(url: URL, redirects = 5): Promise<string> {
	const response = await fetch(url, {
		redirect: "manual",
		signal: AbortSignal.timeout(30_000),
	});
	const location = response.headers.get("location");
	if (location && response.status >= 300 && response.status < 400) {
		const next = new URL(location, url);
		if (next.protocol !== "https:")
			throw new Error(`${url} redirected to an insecure address`);
		if (redirects === 0) throw new Error("There were too many redirects");
		return download(next, redirects - 1);
	}
	if (!response.ok) throw new Error(`${url} answered ${response.status}`);
	const chunks: Uint8Array[] = [];
	let size = 0;
	for await (const chunk of response.body ?? []) {
		size += chunk.length;
		if (size > maxSize)
			throw new Error(`${url} is over ${maxSize / 1_000_000} MB`);
		chunks.push(chunk);
	}
	return Buffer.concat(chunks).toString("utf8");
}

export function openSource(root: string, location?: string): Source {
	const base = location
		? new URL(`${location.replace(/\/+$/, "")}/`, pathToFileURL(`${root}/`))
		: new URL("registry/", import.meta.url);
	if (base.protocol !== "file:" && base.protocol !== "https:")
		throw new Error(
			`The registry must be a local path, a file: URL or an https: URL, not ${location}`,
		);

	const read = async (path: string) => {
		const url = new URL(path, base);
		try {
			return JSON.parse(
				url.protocol === "file:"
					? await readFile(url, "utf8")
					: await download(url),
			);
		} catch (error) {
			throw new Error(`Cannot read ${url}: ${(error as Error).message}`);
		}
	};

	let index: Promise<RegistryIndex> | undefined;
	const readIndex = async () => {
		const value = await read("index.json");
		if (!validIndex(value))
			throw new Error(
				`${base}index.json is not a Canvas registry: ${ajv.errorsText(validIndex.errors)}`,
			);
		return value;
	};

	const source: Source = {
		index: () => {
			index ??= readIndex();
			return index;
		},
		item: async (name) => {
			const { items } = await source.index();
			if (!items.some((item) => item.name === name))
				throw new Error(
					`No item named ${name}. Run canvas search ${name} to find one.`,
				);
			const value = await read(`${name}.json`);
			if (!validItem(value) || value.name !== name)
				throw new Error(
					`${base}${name}.json is not a valid item: ${ajv.errorsText(validItem.errors)}`,
				);
			return value;
		},
	};
	return source;
}

export const projectSource = ({ root, config }: Project) =>
	openSource(root, config.registry);

export async function resolveItems(
	source: Source,
	names: string[],
): Promise<RegistryItem[]> {
	const items = new Map<string, RegistryItem>();
	let wanted = new Set(names);
	while (wanted.size > 0) {
		const found = await Promise.all([...wanted].map(source.item));
		for (const item of found) items.set(item.name, item);
		wanted = new Set(
			found
				.flatMap(({ registryDependencies }) => registryDependencies)
				.map((name) => name.slice(namespace.length))
				.filter((name) => !items.has(name)),
		);
	}
	return [...items.values()];
}
