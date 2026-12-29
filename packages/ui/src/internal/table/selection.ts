export type Selection = ReadonlySet<string>;

export const nothing: Selection = new Set();

export function allSelected(
	ids: readonly string[],
	selection: Selection,
): boolean | "indeterminate" {
	if (selection.size === 0 || ids.length === 0) return false;
	const count = ids.reduce((sum, id) => sum + Number(selection.has(id)), 0);
	if (count === ids.length) return true;
	return count > 0 && "indeterminate";
}

export function withSelected(
	selection: Selection,
	ids: Iterable<string>,
	selected: boolean,
): Selection {
	const next = new Set(selection);
	for (const id of ids) {
		if (selected) next.add(id);
		else next.delete(id);
	}
	return next;
}
