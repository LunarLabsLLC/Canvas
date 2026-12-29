import { Radio, RadioGroup } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<RadioGroup
			aria-label="Billing period"
			defaultValue="month"
			orientation="horizontal"
		>
			<Radio value="month">Monthly</Radio>
			<Radio value="year">Yearly</Radio>
		</RadioGroup>
	);
}
