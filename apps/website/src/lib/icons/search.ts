import type { IconName } from "@lunarlabs/canvas-icons";
import manifest from "@lunarlabs/canvas-icons/manifest.json";

function normalize(text: string) {
	return text.toLowerCase().replace(/[-_\s]/g, "");
}

const index = manifest.map(({ name, category, aliases, tags }) => ({
	name: name as IconName,
	category,
	aliases,
	fields: [name, ...aliases, ...tags].map(normalize),
}));

function match(field: string, word: string) {
	if (field === word) return 0;
	if (field.startsWith(word)) return 2;
	if (field.includes(word)) return 4;
	if (word.length < 3) return Infinity;
	if (word.length >= 4 && Math.abs(field.length - word.length) <= 1) {
		let i = 0;
		while (field[i] === word[i]) i++;
		if (field.length < word.length && field.slice(i) === word.slice(i + 1))
			return 6;
		if (field.length === word.length) {
			if (field.slice(i + 1) === word.slice(i + 1)) return 6;
			if (
				field[i] === word[i + 1] &&
				field[i + 1] === word[i] &&
				field.slice(i + 2) === word.slice(i + 2)
			)
				return 6;
		}
	}
	let position = 0;
	for (const letter of word) {
		const next = field.indexOf(letter, position);
		if (next < 0) return Infinity;
		position = next + 1;
	}
	return 6 + field.length - word.length;
}

export function search(query: string, category: string) {
	const words = query.trim().split(/\s+/).map(normalize);
	const candidates = category
		? index.filter((entry) => entry.category === category)
		: index;
	if (!query.trim()) return candidates.map(({ name }) => name);

	const matches: { name: IconName; score: number }[] = [];
	for (const { name, fields } of candidates) {
		let score = 0;
		for (const word of words) {
			let best = Infinity;
			for (const [i, field] of fields.entries()) {
				best = Math.min(best, match(field, word) + (i === 0 ? 0 : 1));
			}
			score += best;
			if (!Number.isFinite(score)) break;
		}
		if (Number.isFinite(score)) matches.push({ name, score });
	}
	return matches.sort((a, b) => a.score - b.score).map(({ name }) => name);
}

export function suggestions(query: string, category: string) {
	const word = normalize(query);
	const aliases = new Set(
		index
			.filter((entry) => !category || entry.category === category)
			.flatMap((entry) => entry.aliases),
	);
	return Array.from(aliases, (alias) => {
		const text = normalize(alias);
		let score = 0;
		for (let i = 0; i < text.length - 1; i++) {
			if (word.includes(text.slice(i, i + 2))) score++;
		}
		return { alias, score };
	})
		.sort((a, b) => b.score - a.score)
		.slice(0, 3)
		.map(({ alias }) => alias);
}
