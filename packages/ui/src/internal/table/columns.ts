import type { ReactNode } from "react";

export interface Sort {
	column: string;
	direction: "ascending" | "descending";
}

export interface Column<Row> {
	id: string;
	header: string;
	cell?: (row: Row) => ReactNode;
	align?: "start" | "center" | "end";
}

export const contentOf = <Row>(row: Row, { id, cell }: Column<Row>) =>
	cell ? cell(row) : (row as Record<string, ReactNode>)[id];

export function nextSort(sort: Sort | null, column: string): Sort | null {
	if (sort?.column !== column) return { column, direction: "ascending" };
	return sort.direction === "ascending"
		? { column, direction: "descending" }
		: null;
}
