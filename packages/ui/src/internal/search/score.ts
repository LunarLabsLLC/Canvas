import { fold } from "../focus/typeahead.js";

const weakest = 0.3;

function density(word: string, text: string) {
	const first = word.charAt(0);
	let best = 0;
	for (
		let start = text.indexOf(first);
		start >= 0;
		start = text.indexOf(first, start + 1)
	) {
		let end = start;
		for (const letter of word.slice(1)) {
			end = text.indexOf(letter, end + 1);
			if (end < 0) return best;
		}
		best = Math.max(best, word.length / (end - start + 1));
	}
	return best;
}

function rank(word: string, text: string) {
	if (text.startsWith(word)) return 5;
	const parts = text.split(/[^\p{L}\p{N}]+/u);
	if (parts.some((part) => part.startsWith(word))) return 4;
	const initials = parts.map((part) => part.charAt(0)).join("");
	if (word.length > 1 && initials.includes(word)) return 3;
	return text.includes(word) ? 2 : density(word, text);
}

export function score(
	query: string,
	label: string,
	keywords: readonly string[] = [],
) {
	const phrase = fold(query);
	const name = fold(label);
	let total = Number(name.startsWith(phrase));
	for (const word of phrase.split(/\s+/)) {
		const best = Math.max(
			rank(word, name),
			...keywords.map((keyword) => rank(word, fold(keyword)) * 0.75),
		);
		if (best < weakest) return 0;
		total += best;
	}
	return total;
}
