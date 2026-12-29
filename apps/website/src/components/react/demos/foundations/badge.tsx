import { Badge, Inline } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Inline>
			<Badge>Draft</Badge>
			<Badge tone="success">Published</Badge>
			<Badge tone="warning">Review needed</Badge>
			<Badge tone="error">Build failed</Badge>
			<Badge tone="info">Scheduled</Badge>
		</Inline>
	);
}
