import { Divider, Inline, Text } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Inline align="stretch">
			<Text>Docs</Text>
			<Divider orientation="vertical" />
			<Text>Changelog</Text>
			<Divider orientation="vertical" />
			<Text>Status</Text>
		</Inline>
	);
}
