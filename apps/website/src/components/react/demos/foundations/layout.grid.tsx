import { Badge, Grid } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Grid columns={3} gap={3}>
			<Badge>One</Badge>
			<Badge>Two</Badge>
			<Badge>Three</Badge>
			<Badge>Four</Badge>
			<Badge>Five</Badge>
			<Badge>Six</Badge>
		</Grid>
	);
}
