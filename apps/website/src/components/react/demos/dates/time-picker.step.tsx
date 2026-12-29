import {
	Field,
	FieldDescription,
	FieldError,
	FieldLabel,
	TimePicker,
} from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Field name="slot">
			<FieldLabel>Pickup time</FieldLabel>
			<TimePicker min="08:00" max="18:00" step={15} hour12={false} />
			<FieldDescription>Every 15 minutes from 08:00 to 18:00.</FieldDescription>
			<FieldError />
		</Field>
	);
}
