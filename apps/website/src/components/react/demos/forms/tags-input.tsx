import {
	Field,
	FieldDescription,
	FieldLabel,
	TagsInput,
} from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Field name="keywords">
			<FieldLabel>Keywords</FieldLabel>
			<TagsInput defaultValue={["design", "tokens"]} />
			<FieldDescription>Separate them with a comma or Enter.</FieldDescription>
		</Field>
	);
}
