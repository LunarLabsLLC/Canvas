"use client";

import { CodeBlock } from "@lunarlabs/canvas-ui/code-block";
import { Pagination } from "@lunarlabs/canvas-ui/pagination";
import { useState } from "react";

const size = 100;

export function Log({
	lines,
	name,
}: {
	lines: readonly string[];
	name: string;
}) {
	const [page, setPage] = useState<number>();
	const pages = Math.ceil(lines.length / size);
	if (!lines.length) return <p role="status">No output yet.</p>;
	const visible = Math.min(page ?? pages, pages);
	const start = (visible - 1) * size;
	return (
		<div className="cb-log">
			<CodeBlock
				key={visible}
				filename={name}
				code={lines.slice(start, start + size).join("\n")}
				defaultWrap
				labels={{ copy: pages > 1 ? "Copy visible lines" : "Copy output" }}
			/>
			{pages > 1 && (
				<Pagination
					pageCount={pages}
					page={visible}
					onPageChange={(value) => setPage(value === pages ? undefined : value)}
					siblings={0}
					aria-label="Log pages"
				/>
			)}
		</div>
	);
}
