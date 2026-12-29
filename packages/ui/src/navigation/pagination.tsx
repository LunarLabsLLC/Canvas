"use client";

import type { MouseEvent, ReactNode } from "react";
import { type PageItem, pageItems } from "../internal/pagination/items.js";
import { type ChangeHandler, useControlled } from "../internal/state/change.js";
import { cx, type PartProps } from "../lib/props.js";

type PageReason = "item-press" | "previous-press" | "next-press";

export type PaginationProps = Omit<PartProps<"nav">, "children"> & {
	page?: number;
	defaultPage?: number;
	onPageChange?: ChangeHandler<number, PageReason>;
	pageCount?: number;
	total?: number;
	pageSize?: number;
	siblings?: number;
	boundaries?: number;
	getHref?: (page: number) => string;
	disabled?: boolean;
	previousLabel?: string;
	nextLabel?: string;
	getPageLabel?: (page: number) => string;
};

export function Pagination({
	page: controlled,
	defaultPage = 1,
	onPageChange,
	total = 0,
	pageSize = 10,
	pageCount = Math.max(1, Math.ceil(total / pageSize)),
	siblings = 1,
	boundaries = 1,
	getHref,
	disabled = false,
	previousLabel = "Previous page",
	nextLabel = "Next page",
	getPageLabel = (page) => `Page ${page}`,
	className,
	...props
}: PaginationProps) {
	const [wanted, change] = useControlled(controlled, defaultPage, onPageChange);
	const page = Math.max(1, Math.min(wanted, pageCount));

	const link = (
		target: number,
		label: string,
		reason: PageReason,
		children: ReactNode,
	) => {
		const inert = disabled || target < 1 || target > pageCount;
		const shared = {
			className: "cv-button cv-button--ghost",
			"aria-label": label,
			"aria-disabled": inert || undefined,
			"aria-current":
				reason === "item-press" && target === page
					? ("page" as const)
					: undefined,
			onClick: (event: MouseEvent) => {
				const elsewhere = event.metaKey || event.ctrlKey || event.shiftKey;
				if (!inert && !(getHref && elsewhere))
					change(target, reason, event.nativeEvent);
			},
			children,
		};
		if (!getHref) return <button type="button" {...shared} />;
		return inert ? (
			<a role="link" tabIndex={0} {...shared} />
		) : (
			<a href={getHref(target)} {...shared} />
		);
	};
	const item = (entry: PageItem) =>
		typeof entry === "number" ? (
			link(entry, getPageLabel(entry), "item-press", entry)
		) : (
			<span className="cv-pagination-gap" aria-hidden="true">
				…
			</span>
		);

	return (
		<nav aria-label="Pagination" {...props}>
			<ul className={cx("cv-pagination", className)}>
				<li>
					{link(
						page - 1,
						previousLabel,
						"previous-press",
						<span className="cv-glyph cv-glyph--back" aria-hidden="true" />,
					)}
				</li>
				{pageItems(page, pageCount, siblings, boundaries).map((entry) => (
					<li key={entry}>{item(entry)}</li>
				))}
				<li>
					{link(
						page + 1,
						nextLabel,
						"next-press",
						<span className="cv-glyph cv-glyph--forward" aria-hidden="true" />,
					)}
				</li>
			</ul>
		</nav>
	);
}
