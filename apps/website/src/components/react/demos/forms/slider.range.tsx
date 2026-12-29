import { Slider } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Slider
			aria-label="Price range"
			defaultValue={[20, 80]}
			step={5}
			format={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }}
			thumbLabels={["Lowest price", "Highest price"]}
			showValue
		/>
	);
}
