import { Inline, Kbd, Text } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Inline align="center" gap={2}>
			<Text>Search with</Text>
			<Kbd>Ctrl</Kbd>
			<Kbd>K</Kbd>
		</Inline>
	);
}
