import { Input, Stack } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Stack gap={3}>
			<Input aria-label="Website" type="url" placeholder="https://" />
			<Input aria-label="Seats" type="number" defaultValue="5" />
			<Input aria-label="Workspace" defaultValue="lunarlabs" disabled />
		</Stack>
	);
}
