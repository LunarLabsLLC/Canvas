import { DatePicker, Field, FieldLabel } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Field name="due">
			<FieldLabel>Due date</FieldLabel>
			<DatePicker />
		</Field>
	);
}
