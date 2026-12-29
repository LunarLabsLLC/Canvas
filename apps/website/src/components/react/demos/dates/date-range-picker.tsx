import {
	DateRangePicker,
	Field,
	FieldError,
	FieldLabel,
} from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Field name="period">
			<FieldLabel>Reporting period</FieldLabel>
			<DateRangePicker
				defaultValue={{ start: "2027-01-01", end: "2027-03-31" }}
			/>
			<FieldError />
		</Field>
	);
}
