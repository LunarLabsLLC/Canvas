import { Heading, Stack, Text } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Stack gap={2}>
			<Heading level={3} size="2xl">
				Quarterly report
			</Heading>
			<Text tone="secondary">Updated by the finance team.</Text>
			<Text numeric size="sm">
				1,204.50
			</Text>
		</Stack>
	);
}
