import { useState } from "react";
import { Button, Inline, Stack, Stepper } from "../../src/index.js";

const steps = [
	{ label: "Repository", description: "lagoon-web" },
	{ label: "Build", description: "Bun 1.4" },
	{ label: "Domains", description: "Add at least one" },
	{ label: "Review" },
];

export function Steppers() {
	const [step, setStep] = useState(2);
	return (
		<Stack gap={8}>
			<Stepper
				aria-label="Deploy"
				steps={steps}
				step={step}
				onStepChange={setStep}
			/>
			<Inline gap={2}>
				<Button
					variant="secondary"
					disabled={step === 1}
					onClick={() => setStep(step - 1)}
				>
					Back
				</Button>
				<Button
					disabled={step > steps.length}
					onClick={() => setStep(step + 1)}
				>
					{step < steps.length ? "Continue" : "Deploy"}
				</Button>
			</Inline>
			<Stepper
				aria-label="Profile"
				linear={false}
				defaultStep={4}
				steps={[
					{ label: "Details", complete: true },
					{ label: "Billing", error: true },
					{ label: "Single sign-on", disabled: true },
					{ label: "Members" },
				]}
			/>
			<Stepper
				aria-label="Migration"
				orientation="vertical"
				defaultStep={3}
				steps={[
					{
						label: "Export",
						description: "Download the archive from Settings.",
					},
					{
						label: "Check",
						description: "Two tables have no primary key.",
						error: true,
					},
					{
						label: "Import",
						description: "Runs in the background and keeps the old data.",
					},
					{ label: "Switch over" },
				]}
			/>
		</Stack>
	);
}
