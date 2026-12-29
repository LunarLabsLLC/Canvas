import {
	Field,
	FieldError,
	FieldLabel,
	TimePicker,
} from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Field name="reminder">
			<FieldLabel>Reminder</FieldLabel>
			<TimePicker defaultValue="09:30" />
			<FieldError />
		</Field>
	);
}
