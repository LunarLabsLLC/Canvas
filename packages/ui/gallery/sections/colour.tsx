import {
	ColorPicker,
	Field,
	FieldDescription,
	FieldError,
	FieldLabel,
	Grid,
} from "../../src/index.js";

const brand = [
	{ value: "#0f766e", label: "Lagoon" },
	{ value: "#1d4ed8", label: "Harbour" },
	{ value: "#b45309", label: "Amber" },
	{ value: "#be123c", label: "Coral" },
	{ value: "#ffffff", label: "White" },
	{ value: "#0f766e80", label: "Lagoon, half clear" },
];

export const Colour = () => (
	<Grid columns={3} gap={6}>
		<Field>
			<FieldLabel>Accent colour</FieldLabel>
			<ColorPicker defaultValue="#0f766e" swatches={brand} />
			<FieldError />
			<FieldDescription>Type hex, rgb() or oklch().</FieldDescription>
		</Field>
		<Field>
			<FieldLabel>Chart line</FieldLabel>
			<ColorPicker
				alpha={false}
				format="oklch"
				defaultValue="oklch(0.7 0.15 60)"
			/>
			<FieldError />
		</Field>
		<Field disabled>
			<FieldLabel>Inherited colour</FieldLabel>
			<ColorPicker value="#1d4ed8b3" swatches={brand.slice(0, 3)} />
		</Field>
	</Grid>
);
