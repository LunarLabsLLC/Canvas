import type { ChildrenOf, Ids, TreeItem } from "./nodes.js";

export type Check = boolean | "mixed";

export function checksOf(
	items: readonly TreeItem[],
	checked: Ids,
	childrenOf: ChildrenOf,
) {
	const checks = new Map<string, Check>();
	const visit = (item: TreeItem): Check => {
		const states = (childrenOf(item) ?? []).map(visit);
		const [first = checked.has(item.id)] = states;
		const check = states.every((state) => state === first) ? first : "mixed";
		checks.set(item.id, check);
		return check;
	};
	items.forEach(visit);
	return checks;
}

const open = (item: TreeItem, childrenOf: ChildrenOf): TreeItem[] => {
	if (item.disabled) return [];
	const children = childrenOf(item);
	return children?.length
		? children.flatMap((child) => open(child, childrenOf))
		: [item];
};

export function withToggled(
	items: readonly TreeItem[],
	checked: Ids,
	childrenOf: ChildrenOf,
	target: TreeItem,
): Ids {
	const leaves = open(target, childrenOf);
	const on = leaves.some(({ id }) => !checked.has(id));
	const next = new Set(checked);
	for (const { id } of leaves) {
		if (on) next.add(id);
		else next.delete(id);
	}
	for (const [id, check] of checksOf(items, next, childrenOf)) {
		if (check === true) next.add(id);
		else next.delete(id);
	}
	return next;
}
