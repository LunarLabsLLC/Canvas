import { Stepper } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Stepper
			aria-label="Database move"
			orientation="vertical"
			defaultStep={2}
			steps={[
				{ label: "Export", description: "Download the archive." },
				{ label: "Import", description: "Keeps the old data." },
				{ label: "Switch over" },
			]}
		/>
	);
}
