import { useEffect, useState } from "react";
import { useLatest } from "../state/latest.js";
import type { ListItems } from "./options.js";

export type ItemLoader = (
	query: string,
	signal: AbortSignal,
) => Promise<ListItems>;

type Status = "loading" | "ready" | "failed";

const pause = 200;

export function useItems(
	source: ListItems | ItemLoader,
	query: string,
	open: boolean,
): { items: ListItems; status: Status } {
	const [loaded, setLoaded] = useState<{ items: ListItems; status: Status }>({
		items: [],
		status: "loading",
	});
	const latest = useLatest(source);
	const remote = typeof source === "function";

	useEffect(() => {
		if (!remote || !open) return;
		const controller = new AbortController();
		const { signal } = controller;
		const settle = (status: Status, items: ListItems) => {
			if (!signal.aborted) setLoaded({ items, status });
		};
		setLoaded(({ items }) => ({ items, status: "loading" }));
		const timer = setTimeout(
			() =>
				(latest.current as ItemLoader)(query, signal).then(
					(items) => settle("ready", items),
					() => settle("failed", []),
				),
			query ? pause : 0,
		);
		return () => {
			clearTimeout(timer);
			controller.abort();
		};
	}, [remote, open, query, latest]);

	return remote ? loaded : { items: source, status: "ready" };
}
