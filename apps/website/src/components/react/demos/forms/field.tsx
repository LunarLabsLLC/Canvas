import {
	Field,
	FieldDescription,
	FieldLabel,
	Input,
} from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Field name="project">
			<FieldLabel>Project name</FieldLabel>
			<Input placeholder="Marketing site" />
			<FieldDescription>Shown in the sidebar.</FieldDescription>
		</Field>
	);
}
