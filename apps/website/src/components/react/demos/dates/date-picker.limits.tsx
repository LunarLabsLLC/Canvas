import {
	DatePicker,
	Field,
	FieldDescription,
	FieldError,
	FieldLabel,
} from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Field name="start">
			<FieldLabel>First day</FieldLabel>
			<DatePicker defaultValue="2027-03-18" min="2027-03-01" max="2027-05-31" />
			<FieldDescription>Between March and May 2027.</FieldDescription>
			<FieldError />
		</Field>
	);
}
