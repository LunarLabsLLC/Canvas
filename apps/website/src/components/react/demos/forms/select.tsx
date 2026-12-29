import { Select } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Select
			aria-label="Role"
			placeholder="Choose a role"
			items={["Viewer", "Editor", "Admin"]}
		/>
	);
}
