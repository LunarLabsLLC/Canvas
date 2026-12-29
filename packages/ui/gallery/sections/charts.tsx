import {
	BarChart,
	Grid,
	Inline,
	Sparkline,
	Stack,
	StatusStrip,
	type StatusStripItem,
	Text,
	TrendChart,
} from "../../src/index.js";

const times = Array.from(
	{ length: 25 },
	(_, hour) => `${String((hour + 14) % 24).padStart(2, "0")}:00`,
);
const milliseconds = { style: "unit", unit: "millisecond" } as const;

const latency = [
	{
		id: "p50",
		label: "p50",
		values: [
			18, 17, 19, 21, 20, 18, 17, 16, 15, 15, 16, 18, 22, 26, 31, 34, 30, 28,
			27, 25, 24, 22, 21, 20, 19,
		],
	},
	{
		id: "p95",
		label: "p95",
		values: [
			64, 61, 66, 72, 70, 63, 58, 55, 52, 54, 57, 66, 84, 118, 162, 171, 139,
			121, 108, 96, 88, 81, 74, 70, 67,
		],
	},
];

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const day = new Intl.DateTimeFormat("en", {
	day: "numeric",
	month: "short",
	timeZone: "UTC",
});
const incidents: Record<number, Partial<StatusStripItem>> = {
	0: { status: "unknown" },
	1: { status: "unknown" },
	21: { status: "warning", detail: "Slow uploads for 42 minutes" },
	22: { status: "warning", detail: "Slow uploads for 9 minutes" },
	47: { status: "error", detail: "Down for 12 minutes" },
	71: { status: "warning", detail: "Delayed webhooks for 1 hour" },
};
const uptime: StatusStripItem[] = Array.from({ length: 90 }, (_, index) => {
	const date = new Date(Date.UTC(2026, 9, 1 + index));
	return {
		id: date.toISOString(),
		label: day.format(date),
		status: "success",
		...incidents[index],
	};
});

const services: [string, (number | null)[], number][] = [
	["edge-router", [12, 14, 13, 18, 22, 21, 27, 31, 30, 38, 41, 46], 46],
	["billing-api", [30, 28, 29, 26, 27, 22, 23, 19, 17, 18, 14, 11], 11],
	["log-ingest", [20, 21, null, null, 24, 22, 23, 21, 20, 22, 21, 22], 22],
];

export const Charts = () => (
	<Stack gap={10}>
		<TrendChart
			title="Response time"
			categories={times}
			series={latency}
			format={milliseconds}
			limit={{ value: 150, label: "Target" }}
			labels={{ category: "Time (UTC)" }}
			height={200}
		/>
		<Grid columns={2} gap={10}>
			<TrendChart
				title="Memory in use"
				area
				categories={times.slice(0, 13)}
				series={[
					{
						id: "memory",
						label: "Memory",
						values: [41, 43, 42, 47, 52, null, null, 58, 61, 60, 66, 71, 74],
					},
				]}
				max={100}
				format={(value) => `${value}%`}
			/>
			<BarChart
				title="Deployments"
				categories={days}
				series={[
					{ id: "live", label: "Live", values: [14, 19, 22, 17, 25, 4, 2] },
					{ id: "failed", label: "Failed", values: [1, 3, 2, 0, 4, 0, 0] },
				]}
			/>
			<BarChart
				title="Change in requests"
				categories={days}
				series={[
					{
						id: "change",
						label: "Change",
						values: [1200, 3400, -800, 2100, 14800, -6200, -2400],
					},
				]}
				format={{ signDisplay: "exceptZero" }}
			/>
			<TrendChart
				title="Requests by region"
				categories={times.slice(0, 13)}
				series={[
					{
						id: "fra",
						label: "Frankfurt",
						values: [
							820, 840, 910, 980, 1040, 1120, 1210, 1180, 1240, 1310, 1290,
							1360, 1420,
						],
					},
					{
						id: "iad",
						label: "Ashburn",
						values: [
							610, 590, 640, 700, 690, 720, 760, 810, 790, 830, 880, 860, 910,
						],
					},
					{
						id: "nrt",
						label: "Tokyo",
						values: [
							320, 300, 280, 310, 340, 330, 360, 350, 390, 380, 410, 430, 420,
						],
					},
				]}
			/>
		</Grid>
		<StatusStrip title="Uploads, last 90 days" items={uptime} />
		<Grid columns={3} gap={6}>
			{services.map(([name, values, latest]) => (
				<Inline key={name} justify="between">
					<Text size="sm">{name}</Text>
					<Inline gap={3}>
						<Sparkline
							label={`${name} requests per second, last 12 minutes`}
							values={values}
						/>
						<Text size="sm" weight="semibold" numeric>
							{latest}
						</Text>
					</Inline>
				</Inline>
			))}
		</Grid>
		<TrendChart
			title="Errors"
			categories={[]}
			series={[]}
			height={96}
			empty="No readings in the last hour"
		/>
	</Stack>
);
