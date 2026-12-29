import { Slider } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Slider
			aria-label="Volume"
			orientation="vertical"
			defaultValue={40}
			showValue
		/>
	);
}
