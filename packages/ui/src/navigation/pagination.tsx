"use client";

import * as Base from "@ui-sdk/react/pagination";
import { cx, type PartProps } from "../lib/props.js";

export type PaginationProps = Omit<
	PartProps<typeof Base.Pagination>,
	"children"
> & {
	previousLabel?: string;
	nextLabel?: string;
	getPageLabel?: (page: number) => string;
};

const step = "cv-button cv-button--ghost";

export function Pagination({
	previousLabel = "Previous page",
	nextLabel = "Next page",
	getPageLabel = (page) => `Page ${page}`,
	className,
	...props
}: PaginationProps) {
	return (
		<Base.Pagination aria-label="Pagination" {...props}>
			<Base.PaginationList className={cx("cv-pagination", className)}>
				{({ items }) => (
					<>
						<Base.PaginationItem>
							<Base.PaginationPrevious
								aria-label={previousLabel}
								className={step}
							>
								<span className="cv-glyph cv-glyph--back" aria-hidden="true" />
							</Base.PaginationPrevious>
						</Base.PaginationItem>
						{items.map((item) => (
							<Base.PaginationItem key={item}>
								{typeof item === "number" ? (
									<Base.PaginationLink
										page={item}
										aria-label={getPageLabel(item)}
										className={step}
									/>
								) : (
									<Base.PaginationEllipsis className="cv-pagination-gap" />
								)}
							</Base.PaginationItem>
						))}
						<Base.PaginationItem>
							<Base.PaginationNext aria-label={nextLabel} className={step}>
								<span
									className="cv-glyph cv-glyph--forward"
									aria-hidden="true"
								/>
							</Base.PaginationNext>
						</Base.PaginationItem>
					</>
				)}
			</Base.PaginationList>
		</Base.Pagination>
	);
}
