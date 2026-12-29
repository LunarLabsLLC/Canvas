import {
	Calendar,
	DatePicker,
	DateRangePicker,
	Field,
	FieldDescription,
	FieldError,
	FieldLabel,
	Grid,
	Inline,
	Stack,
	Text,
	TimePicker,
} from "../../src/index.js";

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
		<Grid columns={2} gap={6}>
			<Field>
				<FieldLabel>Renewal date</FieldLabel>
				<DatePicker
					defaultValue="2026-12-17"
					min="2026-12-03"
					isDateDisabled={weekend}
				/>
				<FieldError />
				<FieldDescription>Weekdays from 3 December.</FieldDescription>
			</Field>
			<Field>
				<FieldLabel>Invoice date</FieldLabel>
				<DatePicker locale="de-DE" />
				<FieldError />
			</Field>
			<Field>
				<FieldLabel>Report period</FieldLabel>
				<DateRangePicker
					defaultValue={{ start: "2026-12-08", end: "2026-12-17" }}
				/>
				<FieldError />
			</Field>
			<Field>
				<FieldLabel>Start time</FieldLabel>
				<TimePicker defaultValue="09:30" min="08:00" max="18:00" step={15} />
				<FieldError />
				<FieldDescription>Between 8 AM and 6 PM.</FieldDescription>
			</Field>
			<Field>
				<FieldLabel>Backup time</FieldLabel>
				<TimePicker locale="de-DE" defaultValue="23:45" />
				<FieldError />
			</Field>
			<Field disabled>
				<FieldLabel>Contract term</FieldLabel>
				<DateRangePicker value={{ start: "2026-01-01", end: "2027-12-31" }} />
			</Field>
		</Grid>
	</Stack>
);
