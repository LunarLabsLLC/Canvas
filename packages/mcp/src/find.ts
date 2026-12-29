import type { Data, ItemType } from "./data";

export interface Match {
	name: string;
	type: ItemType;
	description: string;
}

interface Entry extends Match {
	fields: string[];
}

const plain = (text: string) => text.toLowerCase().replaceAll(/[-_/\s]+/g, " ");

const entriesOf = ({ items, icons }: Data): Entry[] => [
	...items.map(({ name, type, title, description, keywords }) => ({
		name,
		type,
		description,
		fields: [name, title, keywords.join(" "), description].map(plain),
	})),
	...icons.map(({ name, category, tags, aliases }) => ({
		name,
		type: "icon" as const,
		description: `Icon. ${[...aliases, ...tags].join(", ")}`,
		fields: [name, "", `${category} ${aliases.join(" ")}`, tags.join(" ")].map(
			plain,
		),
	})),
];

function score(fields: string[], word: string) {
	const field = fields.findIndex((text) => text.includes(word));
	if (field < 0) return 0;
	const whole = fields[field]?.split(" ").includes(word) ? 1 : 0;
	return 2 * (fields.length - field) + whole;
}

export function find(data: Data, query: string, type?: ItemType): Match[] {
	const entries = entriesOf(data).filter(
		(entry) => !type || entry.type === type,
	);
	const phrase = plain(query).trim();
	const words = phrase.split(" ").filter(Boolean);
	if (words.length === 0) return entries;
	const scored = entries.map((entry) => {
		const scores = words.map((word) => score(entry.fields, word));
		return {
			entry,
			matched: scores.filter(Boolean).length,
			total:
				scores.reduce((sum, value) => sum + value, 0) +
				(entry.fields[0] === phrase ? 100 : 0),
		};
	});
	const most = Math.max(...scored.map(({ matched }) => matched));
	if (most === 0) return [];
	return scored
		.filter(({ matched }) => matched === most)
		.sort((a, b) => b.total - a.total)
		.map(({ entry }) => entry);
}

export function unknown(data: Data, name: string, type?: ItemType) {
	const words = plain(name)
		.split(" ")
		.filter((word) => word.length > 2);
	const close = (words.length > 0 ? find(data, words.join(" "), type) : [])
		.slice(0, 5)
		.map((match) => match.name);
	const hint =
		close.length > 0
			? `Close matches: ${close.join(", ")}.`
			: "Use search to find one.";
	return new Error(`No ${type ?? "item"} named "${name}". ${hint}`);
}
