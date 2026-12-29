import { Button, Inline, Stack, Stepper } from "@lunarlabs/canvas-ui";
import { useState } from "react";

const steps = [
	{ label: "Account" },
	{ label: "Plan", description: "Monthly or yearly" },
	{ label: "Payment" },
];

export default function Demo() {
	const [step, setStep] = useState(2);

	return (
		<Stack gap={6}>
			<Stepper
				aria-label="Checkout"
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
					{step < steps.length ? "Continue" : "Pay"}
				</Button>
			</Inline>
		</Stack>
	);
}
