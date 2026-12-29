"use client";

import { Badge } from "@lunarlabs/canvas-ui/badge";
import { Pagination } from "@lunarlabs/canvas-ui/pagination";
import { type ReactNode, useState } from "react";

const tones = {
	queued: "neutral",
	running: "info",
	failed: "error",
	cancelled: "neutral",
	succeeded: "success",
} as const;
export type RunState = keyof typeof tones;
export function RunStatus({ state }: { state: RunState }) {
	return (
		<Badge tone={tones[state]}>
			{state.charAt(0).toUpperCase() + state.slice(1)}
		</Badge>
	);
}

const size = 10;
export function PagedList<Row>({
	rows,
	children,
}: {
	rows: readonly Row[];
	children: (rows: readonly Row[]) => ReactNode;
}) {
	const [page, setPage] = useState(1);
	const current = Math.min(page, Math.max(1, Math.ceil(rows.length / size)));
	const start = (current - 1) * size;
	return (
		<>
			{children(rows.slice(start, start + size))}
			{rows.length > size && (
				<Pagination
					page={current}
					onPageChange={setPage}
					total={rows.length}
					pageSize={size}
					siblings={0}
				/>
			)}
		</>
	);
}
