import { Button, Inline } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Inline>
			<Button>Publish</Button>
			<Button variant="secondary">Preview</Button>
			<Button variant="ghost">Discard</Button>
			<Button variant="danger">Delete</Button>
		</Inline>
	);
}
