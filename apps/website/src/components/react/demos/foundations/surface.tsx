import { Heading, Stack, Surface, Text } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Surface render={<article />}>
			<Stack gap={1}>
				<Heading level={3} size="base">
					Field notes
				</Heading>
				<Text size="sm" tone="secondary">
					Twelve sketches from the coast, added on Tuesday.
				</Text>
			</Stack>
		</Surface>
	);
}
