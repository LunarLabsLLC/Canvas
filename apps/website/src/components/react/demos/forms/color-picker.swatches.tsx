import { ColorPicker } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<ColorPicker
			aria-label="Label colour"
			alpha={false}
			format="oklch"
			defaultValue="#0f766e"
			swatches={[
				{ value: "#0f766e", label: "Lagoon" },
				{ value: "#b45309", label: "Amber" },
				{ value: "#be123c", label: "Rose" },
				{ value: "#1d4ed8", label: "Blue" },
			]}
		/>
	);
}
