import { Combobox } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Combobox
			aria-label="Branch"
			allowCustomValue
			defaultValue="main"
			items={["main", "develop", "release"]}
		/>
	);
}
