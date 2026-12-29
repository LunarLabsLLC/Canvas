import { Grid, Slider, Stack, Surface, Text } from "@lunarlabs/canvas-ui";
import { useState } from "react";

const teams = ["Design", "Research", "Platform", "Support"];

export default function Demo() {
	const [width, setWidth] = useState(100);
	return (
		<Stack gap={4}>
			<Slider
				aria-label="Available width"
				min={30}
				value={width}
				onValueChange={setWidth}
				format={(percent) => `${percent}%`}
				showValue
			/>
			<Grid columns={3} gap={3} style={{ inlineSize: `${width}%` }}>
				{teams.map((team) => (
					<Surface key={team} padding={3}>
						<Text size="sm">{team}</Text>
					</Surface>
				))}
			</Grid>
		</Stack>
	);
}
