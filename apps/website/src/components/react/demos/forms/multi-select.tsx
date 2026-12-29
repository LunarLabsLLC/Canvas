import { Field, FieldLabel, MultiSelect } from "@lunarlabs/canvas-ui";

const labels = ["Accessibility", "Bug", "Docs", "Performance", "Security"];

export default function Demo() {
	return (
		<Field name="labels">
			<FieldLabel>Labels</FieldLabel>
			<MultiSelect items={labels} defaultValue={["Bug", "Security"]} />
		</Field>
	);
}
