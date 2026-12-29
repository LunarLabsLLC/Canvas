import { Checkbox, Stack } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Stack gap={3}>
			<Checkbox defaultChecked="indeterminate">Select all files</Checkbox>
			<Checkbox disabled>Weekly digest</Checkbox>
			<Checkbox disabled defaultChecked>
				Security alerts
			</Checkbox>
		</Stack>
	);
}
