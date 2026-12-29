import { Stack, Table, type TableColumn } from "@lunarlabs/canvas-ui";

const columns: TableColumn<{ id: string }>[] = [
	{ id: "id", header: "Invoice" },
	{ id: "total", header: "Total", align: "end" },
];
const shared = { columns, rows: [], getRowId: ({ id }: { id: string }) => id };

export default function Demo() {
	return (
		<Stack gap={8}>
			<Table {...shared} aria-label="Invoices" loading />
			<Table
				{...shared}
				aria-label="Overdue invoices"
				empty="Nothing overdue"
			/>
		</Stack>
	);
}
