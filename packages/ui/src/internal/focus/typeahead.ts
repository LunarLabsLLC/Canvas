const pause = 500;

export const fold = (text: string) =>
	text.normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();

export function createTypeahead() {
	let query = "";
	let typed = Number.NEGATIVE_INFINITY;
	const typing = () => performance.now() - typed < pause;

	return {
		accepts(
			{
				key,
				altKey,
				ctrlKey,
				metaKey,
			}: Pick<KeyboardEvent, "key" | "altKey" | "ctrlKey" | "metaKey">,
			labels: readonly string[],
		) {
			if (key.length !== 1 || altKey || ctrlKey || metaKey) return false;
			const phrase = `${fold(query)} `;
			return (
				key !== " " ||
				(typing() && labels.some((label) => fold(label).startsWith(phrase)))
			);
		},

		find(key: string, labels: readonly string[], current: number) {
			query = (typing() ? query : "") + key;
			typed = performance.now();
			const search = (text: string) => {
				const start = text.length > 1 ? Math.max(current, 0) : current + 1;
				const order = labels.map((_, step) => (start + step) % labels.length);
				return order.find((index) =>
					fold(labels[index] ?? "").startsWith(text),
				);
			};
			const text = query.toLowerCase();
			const [letter = ""] = text;
			const repeated = letter.repeat(text.length) === text;
			return (
				search(fold(text)) ?? (repeated ? search(fold(letter)) : undefined)
			);
		},
	};
}
