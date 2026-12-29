import type { ReactNode } from "react";

export interface TreeItem {
	id: string;
	label: string;
	icon?: ReactNode;
	detail?: ReactNode;
	disabled?: boolean;
	branch?: boolean;
	children?: readonly TreeItem[];
}

export type Ids = ReadonlySet<string>;
export type ChildrenOf = (item: TreeItem) => readonly TreeItem[] | undefined;

export interface TreeNode {
	item: TreeItem;
	level: number;
	parent?: string;
	position: number;
	count: number;
	branch: boolean;
	open: boolean;
}

export function visibleNodes(
	items: readonly TreeItem[],
	expanded: Ids,
	childrenOf: ChildrenOf,
	level = 1,
	parent?: string,
): TreeNode[] {
	return items.flatMap((item, index) => {
		const children = childrenOf(item);
		const branch = children ? children.length > 0 : item.branch === true;
		const open = branch && expanded.has(item.id);
		const node = {
			item,
			level,
			parent,
			position: index + 1,
			count: items.length,
			branch,
			open,
		};
		return open && children
			? [
					node,
					...visibleNodes(children, expanded, childrenOf, level + 1, item.id),
				]
			: [node];
	});
}
