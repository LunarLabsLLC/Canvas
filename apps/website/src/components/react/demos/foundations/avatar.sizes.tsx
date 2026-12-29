import { Avatar, Inline } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Inline align="center">
			<Avatar name="Ada Lovelace" size="sm" />
			<Avatar name="Ada Lovelace" />
			<Avatar name="Ada Lovelace" size="lg" />
		</Inline>
	);
}
