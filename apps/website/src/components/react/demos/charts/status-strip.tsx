import { StatusStrip, type StatusStripItem } from "@lunarlabs/canvas-ui";

const day = new Intl.DateTimeFormat("en", {
	day: "numeric",
	month: "short",
	timeZone: "UTC",
});

const incidents: Record<number, Partial<StatusStripItem>> = {
	0: { status: "unknown" },
	11: { status: "warning", detail: "Slow uploads for 42 minutes" },
	12: { status: "warning", detail: "Slow uploads for 9 minutes" },
	33: { status: "error", detail: "Down for 12 minutes" },
};

const items: StatusStripItem[] = Array.from({ length: 45 }, (_, index) => {
	const date = new Date(Date.UTC(2026, 10, 15 + index));
	return {
		id: date.toISOString(),
		label: day.format(date),
		status: "success",
		...incidents[index],
	};
});

export default function Demo() {
	return (
		<StatusStrip
			title="Uploads, last 45 days"
			items={items}
			labels={{ period: "Day" }}
		/>
	);
}
