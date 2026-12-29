import { Select } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Select
			aria-label="Region"
			placeholder="Choose a region"
			items={[
				{
					type: "group",
					label: "Europe",
					items: [
						{ value: "fra", label: "Frankfurt" },
						{ value: "lon", label: "London" },
					],
				},
				{
					type: "group",
					label: "Americas",
					items: [
						{ value: "iad", label: "Washington, D.C." },
						{ value: "gru", label: "São Paulo", disabled: true },
					],
				},
			]}
		/>
	);
}
