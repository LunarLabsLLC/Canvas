import { Settings } from "@lunarlabs/canvas-icons/react";
import { IconButton, Tooltip } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Tooltip content="Settings">
			<IconButton aria-label="Settings" variant="secondary">
				<Settings />
			</IconButton>
		</Tooltip>
	);
}
