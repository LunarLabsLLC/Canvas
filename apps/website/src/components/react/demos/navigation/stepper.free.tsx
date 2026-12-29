import { Stepper } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Stepper
			aria-label="Workspace setup"
			linear={false}
			defaultStep={4}
			steps={[
				{ label: "Details", complete: true },
				{ label: "Billing", error: true },
				{ label: "Sign-on", disabled: true },
				{ label: "Members" },
			]}
		/>
	);
}
