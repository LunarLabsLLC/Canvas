import { Select } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Select
			aria-label="Notify about"
			multiple
			defaultValue={["Deploys"]}
			items={["Deploys", "Comments", "Invoices"]}
		/>
	);
}
