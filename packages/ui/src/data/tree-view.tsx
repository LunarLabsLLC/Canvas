"use client";

import {
	type CSSProperties,
	type FocusEvent,
	type KeyboardEvent,
	type MouseEvent,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { isRtl, rovingIndex } from "../internal/focus/roving.js";
import { createTypeahead } from "../internal/focus/typeahead.js";
import { LiveRegion } from "../internal/live/region.js";
import { mergeProps } from "../internal/render/render-element.js";
import {
	type ChangeHandler,
	type EventDetails,
	useControlled,
} from "../internal/state/change.js";
import { checksOf, withToggled } from "../internal/tree/checks.js";
import {
	type Ids,
	type TreeItem,
	type TreeNode,
	visibleNodes,
} from "../internal/tree/nodes.js";
import type { PartProps } from "../lib/props.js";

export type { TreeItem };
export type TreeIds = Ids;

const words = {
	loading: "Loading",
	failed: "Could not load. Open it to try again.",
};

type ExpandReason = "item-press" | "list-navigation" | "load-error";
type SelectReason =
	"item-press" | "list-navigation" | "select-all" | "children-load";

export type TreeViewProps = Omit<PartProps<"ul">, "children" | "role"> & {
	items: readonly TreeItem[];
	expanded?: TreeIds;
	defaultExpanded?: TreeIds;
	onExpandedChange?: ChangeHandler<TreeIds, ExpandReason>;
	selectionMode?: "none" | "single" | "multiple" | "checkbox";
	selection?: TreeIds;
	defaultSelection?: TreeIds;
	onSelectionChange?: ChangeHandler<TreeIds, SelectReason>;
	onAction?: (
		item: TreeItem,
		details: EventDetails<"item-press" | "enter-key">,
	) => void;
	loadChildren?: (item: TreeItem) => Promise<readonly TreeItem[]>;
	labels?: Partial<typeof words>;
};

const none: TreeIds = new Set();

const without = (ids: TreeIds, id: string): TreeIds => {
	const next = new Set(ids);
	next.delete(id);
	return next;
};

export function TreeView({
	items,
	expanded: controlledExpanded,
	defaultExpanded = none,
	onExpandedChange,
	selectionMode = "single",
	selection: controlledSelection,
	defaultSelection = none,
	onSelectionChange,
	onAction,
	loadChildren,
	labels,
	...props
}: TreeViewProps) {
	const text = { ...words, ...labels };
	const [active, setActive] = useState<string>();
	const [loaded, setLoaded] = useState<
		ReadonlyMap<string, readonly TreeItem[] | "failed">
	>(new Map());
	const [message, announce] = useState("");
	const pending = useRef(new Set<string>());
	const anchor = useRef<string>(undefined);
	const [typeahead] = useState(createTypeahead);
	const [expanded, changeExpanded, latestExpanded] = useControlled(
		controlledExpanded,
		defaultExpanded,
		onExpandedChange,
	);
	const [selection, select, latestSelection] = useControlled(
		controlledSelection,
		defaultSelection,
		onSelectionChange,
	);

	const childrenOf = useMemo(
		() => (item: TreeItem) => {
			const late = loaded.get(item.id);
			return item.children ?? (late === "failed" ? undefined : late);
		},
		[loaded],
	);
	const nodes = useMemo(
		() => visibleNodes(items, expanded, childrenOf),
		[items, expanded, childrenOf],
	);
	const checking = selectionMode === "checkbox";
	const checks = useMemo(
		() => (checking ? checksOf(items, selection, childrenOf) : undefined),
		[checking, items, selection, childrenOf],
	);
	const stop = (
		nodes.find(({ item }) => item.id === active) ??
		nodes.find(({ item }) => selection.has(item.id)) ??
		nodes[0]
	)?.item.id;

	useEffect(() => {
		const load = async (item: TreeItem) => {
			if (!loadChildren || pending.current.has(item.id)) return;
			pending.current.add(item.id);
			announce(`${text.loading} ${item.label}`);
			try {
				const children = await loadChildren(item);
				setLoaded((all) => new Map(all).set(item.id, children));
				announce("");
				if (checking && latestSelection.current.has(item.id))
					select(
						new Set([
							...latestSelection.current,
							...children.map(({ id }) => id),
						]),
						"children-load",
					);
			} catch {
				setLoaded((all) => new Map(all).set(item.id, "failed"));
				announce(`${item.label}: ${text.failed}`);
				changeExpanded(without(latestExpanded.current, item.id), "load-error");
			} finally {
				pending.current.delete(item.id);
			}
		};
		for (const { item, open } of nodes)
			if (open && !childrenOf(item) && !loaded.has(item.id)) load(item);
	});

	const isLoading = ({ item, open }: TreeNode) =>
		open && !childrenOf(item) && !loaded.has(item.id);

	const toggle = (
		{ item, open }: TreeNode,
		reason: ExpandReason,
		event: Event,
	) => {
		if (loaded.get(item.id) === "failed")
			setLoaded((all) => {
				const next = new Map(all);
				next.delete(item.id);
				return next;
			});
		changeExpanded(
			open ? without(expanded, item.id) : new Set([...expanded, item.id]),
			reason,
			event,
		);
	};

	const flip = ({ item }: TreeNode, reason: SelectReason, event: Event) => {
		if (item.disabled) return;
		anchor.current = item.id;
		if (checking)
			select(withToggled(items, selection, childrenOf, item), reason, event);
		else
			select(
				selection.has(item.id)
					? without(selection, item.id)
					: new Set([...selection, item.id]),
				reason,
				event,
			);
	};

	const only = ({ item }: TreeNode, reason: SelectReason, event: Event) => {
		if (item.disabled) return;
		anchor.current = item.id;
		if (selection.size !== 1 || !selection.has(item.id))
			select(new Set([item.id]), reason, event);
	};

	const extend = (
		from: number,
		to: number,
		reason: SelectReason,
		event: Event,
	) => {
		const range = nodes.slice(Math.min(from, to), Math.max(from, to) + 1);
		const ids = range
			.filter(({ item }) => !item.disabled)
			.map(({ item }) => item.id);
		select(new Set([...selection, ...ids]), reason, event);
	};

	const fromAnchor = (index: number) => {
		const from = nodes.findIndex(({ item }) => item.id === anchor.current);
		return from < 0 ? index : from;
	};

	const press = (index: number, event: MouseEvent | KeyboardEvent) => {
		const node = nodes[index];
		if (!node) return;
		const { ctrlKey, metaKey, shiftKey, nativeEvent } = event;
		if (checking || (selectionMode === "multiple" && (ctrlKey || metaKey)))
			flip(node, "item-press", nativeEvent);
		else if (selectionMode === "multiple" && shiftKey)
			extend(fromAnchor(index), index, "item-press", nativeEvent);
		else {
			if (selectionMode !== "none") only(node, "item-press", nativeEvent);
			if (selectionMode !== "multiple" && node.branch)
				toggle(node, "item-press", nativeEvent);
		}
	};

	const onKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
		const { currentTarget, key, nativeEvent, shiftKey, target } = event;
		const elements = [...currentTarget.children] as HTMLElement[];
		const index = elements.indexOf(target as HTMLElement);
		const node = nodes[index];
		if (!node || event.defaultPrevented || event.altKey) return;
		const { item, branch, open, parent } = node;
		const mod = event.ctrlKey || event.metaKey;
		const many = selectionMode === "multiple";
		const go = (to: number) => elements[to]?.focus();
		const plain = !mod && !shiftKey;
		const [into, out] = isRtl(currentTarget)
			? ["ArrowLeft", "ArrowRight"]
			: ["ArrowRight", "ArrowLeft"];
		const next = rovingIndex(event, index, nodes.length, { loop: false });

		const act = () => {
			if (next !== undefined) go(next);
			else if (plain && key === into) {
				if (branch && !open) toggle(node, "list-navigation", nativeEvent);
				else if (open && nodes[index + 1]?.parent === item.id) go(index + 1);
			} else if (plain && key === out) {
				if (open) toggle(node, "list-navigation", nativeEvent);
				else go(nodes.findIndex((other) => other.item.id === parent));
			} else if (!mod && key === "*") {
				const siblings = nodes.filter(
					(other) => other.parent === parent && other.branch,
				);
				changeExpanded(
					new Set([...expanded, ...siblings.map((other) => other.item.id)]),
					"list-navigation",
					nativeEvent,
				);
			} else if (many && shiftKey && !mod && /^Arrow(Up|Down)$/.test(key)) {
				const to = index + (key === "ArrowUp" ? -1 : 1);
				const reached = nodes[to];
				if (!reached) return;
				go(to);
				flip(reached, "list-navigation", nativeEvent);
			} else if (many && shiftKey && mod && /^(Home|End)$/.test(key)) {
				const to = key === "Home" ? 0 : nodes.length - 1;
				extend(index, to, "list-navigation", nativeEvent);
				go(to);
			} else if (many && mod && key.toLowerCase() === "a")
				extend(0, nodes.length - 1, "select-all", nativeEvent);
			else if (mod) return false;
			else if (key === "Enter") {
				if (!onAction) press(index, event);
				else if (!item.disabled)
					onAction(item, { reason: "enter-key", event: nativeEvent });
			} else {
				const names = nodes.map((other) => other.item.label);
				if (typeahead.accepts(event, names)) {
					const found = typeahead.find(key, names, index);
					if (found !== undefined) go(found);
				} else if (key !== " ") return false;
				else if (many && shiftKey)
					extend(fromAnchor(index), index, "item-press", nativeEvent);
				else if (many || checking) flip(node, "item-press", nativeEvent);
				else if (selectionMode === "single")
					only(node, "item-press", nativeEvent);
				else press(index, event);
			}
			return true;
		};
		if (act() !== false) event.preventDefault();
	};

	const indexOf = (event: MouseEvent<HTMLUListElement>) => {
		const element = (event.target as Element).closest(".cv-tree-item");
		return element ? [...event.currentTarget.children].indexOf(element) : -1;
	};

	const own = {
		role: "tree",
		className: "cv-tree",
		"aria-multiselectable": selectionMode === "multiple" || undefined,
		onKeyDown,
		onFocus: ({ currentTarget, target }: FocusEvent<HTMLUListElement>) => {
			const index = [...currentTarget.children].indexOf(target);
			if (index >= 0) setActive(nodes[index]?.item.id);
		},
		onClick: (event: MouseEvent<HTMLUListElement>) => {
			const index = indexOf(event);
			const node = nodes[index];
			const chevron = (event.target as Element).closest(".cv-tree-toggle");
			if (node?.branch && chevron)
				toggle(node, "item-press", event.nativeEvent);
			else press(index, event);
		},
		onDoubleClick: (event: MouseEvent<HTMLUListElement>) => {
			const item = nodes[indexOf(event)]?.item;
			if (item && !item.disabled)
				onAction?.(item, { reason: "item-press", event: event.nativeEvent });
		},
	};

	return (
		<>
			<ul {...mergeProps(own, props)}>
				{nodes.map((node) => {
					const { item, level, position, count, branch, open } = node;
					const { id, label, icon, detail, disabled } = item;
					const check = checks?.get(id);
					const loading = isLoading(node);
					const line = {
						role: "treeitem",
						className: "cv-tree-item",
						style: { "--level": level } as CSSProperties,
						tabIndex: id === stop ? 0 : -1,
						"aria-level": level,
						"aria-posinset": position,
						"aria-setsize": count,
						"aria-expanded": branch ? open : undefined,
						"aria-checked": check,
						"aria-selected":
							checking || selectionMode === "none"
								? undefined
								: selection.has(id),
						"aria-busy": loading || undefined,
						"aria-disabled": disabled,
					};
					const box = {
						className: "cv-checkbox",
						"aria-hidden": true,
						"aria-checked": check,
						"aria-disabled": disabled,
					};
					return (
						<li key={id} {...line}>
							<span className="cv-tree-toggle" aria-hidden="true">
								{loading ? (
									<span className="cv-spinner" />
								) : (
									branch && <span className="cv-glyph cv-glyph--forward" />
								)}
							</span>
							{checking && <span {...box} />}
							{icon && (
								<span className="cv-tree-icon" aria-hidden="true">
									{icon}
								</span>
							)}
							<span className="cv-tree-label">{label}</span>
							{loaded.get(id) === "failed" ? (
								<span className="cv-tree-error">{text.failed}</span>
							) : (
								detail !== undefined && (
									<span className="cv-tree-detail">{detail}</span>
								)
							)}
						</li>
					);
				})}
			</ul>
			{loadChildren && <LiveRegion priority="polite">{message}</LiveRegion>}
		</>
	);
}
