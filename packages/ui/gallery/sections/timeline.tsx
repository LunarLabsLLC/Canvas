import {
	Grid,
	Link,
	Stack,
	Text,
	Timeline,
	type TimelineItem,
} from "../../src/index.js";

const Commit = ({ children }: { children: string }) => (
	<Link href="#timeline">{children}</Link>
);

const activity: TimelineItem[] = [
	{
		id: "live",
		time: "2026-12-29T09:42:00Z",
		status: "success",
		title: "edge-router went live in Frankfurt",
		description: (
			<>
				Commit <Commit>9d3d41c</Commit> took 48 seconds to roll out.
			</>
		),
	},
	{
		id: "config",
		time: "2026-12-29T09:12:00Z",
		title: "Request timeout changed from 30 to 10 seconds",
	},
	{
		id: "failed",
		time: "2026-12-29T08:58:00Z",
		status: "error",
		title: "search-index failed its readiness check",
		description:
			"The previous version kept serving traffic. The new one answered with 503 for 60 seconds.",
	},
	{
		id: "certificate",
		time: "2026-12-28T17:05:00Z",
		status: "warning",
		title: "The certificate for assets.example.com ends in 7 days",
	},
	{
		id: "region",
		time: "2026-12-28T11:20:00Z",
		status: "info",
		title: "Tokyo is open for new services",
	},
];

const people: TimelineItem[] = [
	["Imani Okafor", "approved the rollback of webhooks", "2026-12-29T09:50:00Z"],
	["Jonas Weber", "added a note to the incident", "2026-12-29T09:31:00Z"],
	["Mei Tanaka", "opened the incident", "2026-12-28T22:47:00Z"],
].map(([name = "", did, time = ""]) => ({
	id: time,
	time,
	title: `${name} ${did}`,
	marker: <span className="cv-glyph cv-glyph--check" />,
}));

export const History = () => (
	<Grid columns={2} gap={8}>
		<Timeline aria-label="Deployments" items={activity} timeZone="UTC" />
		<Stack gap={3}>
			<Text size="sm" weight="semibold" id="incident">
				Incident 214
			</Text>
			<Timeline
				aria-labelledby="incident"
				items={people}
				groupByDay={false}
				timeZone="UTC"
			/>
		</Stack>
	</Grid>
);
