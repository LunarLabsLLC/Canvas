import { Plus, Settings, Trash } from "@lunarlabs/canvas-icons/react";
import { IconButton, Inline } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Inline>
			<IconButton aria-label="Add page" variant="primary">
				<Plus />
			</IconButton>
			<IconButton aria-label="Settings" variant="secondary">
				<Settings />
			</IconButton>
			<IconButton aria-label="Delete page">
				<Trash />
			</IconButton>
		</Inline>
	);
}
