import { Checkbox, Stack } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Stack gap={3}>
			<Checkbox defaultChecked>Email me about replies</Checkbox>
			<Checkbox>Email me about mentions</Checkbox>
		</Stack>
	);
}
