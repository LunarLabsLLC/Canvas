import { Button, Inline, Surface, Text } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Surface elevated padding={3}>
			<Inline justify="between" gap={4}>
				<Text size="sm">3 files selected</Text>
				<Button size="sm" variant="secondary">
					Move
				</Button>
			</Inline>
		</Surface>
	);
}
