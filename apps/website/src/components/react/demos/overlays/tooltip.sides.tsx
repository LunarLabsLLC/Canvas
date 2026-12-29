import { Button, Inline, Tooltip } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Inline>
			{(["top", "right", "bottom", "left"] as const).map((side) => (
				<Tooltip key={side} side={side} content={`Shown on the ${side}`}>
					<Button variant="secondary">{side}</Button>
				</Tooltip>
			))}
		</Inline>
	);
}
