export type PageItem = number | "gap-start" | "gap-end";

const range = (from: number, to: number) =>
	Array.from({ length: Math.max(0, to - from + 1) }, (_, step) => from + step);

export function pageItems(
	page: number,
	count: number,
	siblings: number,
	boundaries: number,
): PageItem[] {
	const middle = siblings * 2 + 1;
	if (count <= middle + boundaries * 2 + 2) return range(1, count);
	const first = boundaries + 2;
	const last = count - boundaries - 1;
	const start = Math.max(first, Math.min(page - siblings, last - middle + 1));
	const end = start + middle - 1;
	return [
		...range(1, boundaries),
		start === first ? boundaries + 1 : "gap-start",
		...range(start, end),
		end === last ? count - boundaries : "gap-end",
		...range(count - boundaries + 1, count),
	];
}
