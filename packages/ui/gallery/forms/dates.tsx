import { Calendar, Inline, Stack, Text } from "../../src/index.js";

const weekend = (date: string) =>
	[0, 6].includes(new Date(`${date}T00:00Z`).getUTCDay());

export const Dates = () => (
	<Stack gap={8}>
		<Inline gap={8} align="start">
			<Stack gap={2}>
				<Text size="sm" weight="semibold">
					Release day
				</Text>
				<Calendar
					aria-label="Release day"
					defaultValue="2026-12-17"
					min="2026-12-03"
					isDateDisabled={weekend}
				/>
			</Stack>
			<Stack gap={2}>
				<Text size="sm" weight="semibold">
					Maintenance window
				</Text>
				<Calendar
					mode="range"
					aria-label="Maintenance window"
					defaultValue={{ start: "2026-12-08", end: "2026-12-17" }}
				/>
			</Stack>
			<Stack gap={2}>
				<Text size="sm" weight="semibold">
					On-call days
				</Text>
				<Calendar
					mode="multiple"
					locale="de-DE"
					aria-label="On-call days"
					defaultValue={["2026-12-02", "2026-12-10", "2026-12-29"]}
				/>
			</Stack>
		</Inline>
	</Stack>
);
