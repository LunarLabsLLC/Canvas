import { Badge, Button, Inline, Stack, Text } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Stack gap={3}>
			<Inline justify="between" align="center">
				<Text weight="semibold">Spring release</Text>
				<Badge tone="success">Live</Badge>
			</Inline>
			<Text tone="secondary">Stack sets the rhythm. Inline keeps a row.</Text>
			<Inline gap={2}>
				<Button size="sm">Open</Button>
				<Button size="sm" variant="secondary">
					Share
				</Button>
			</Inline>
		</Stack>
	);
}
