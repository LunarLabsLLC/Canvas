import { Combobox, Field, FieldError, FieldLabel } from "@lunarlabs/canvas-ui";

const regions = ["Frankfurt", "Helsinki", "Oregon", "Singapore", "Virginia"];

export default function Demo() {
	return (
		<Field name="region">
			<FieldLabel>Region</FieldLabel>
			<Combobox items={regions} placeholder="Search regions" />
			<FieldError />
		</Field>
	);
}
