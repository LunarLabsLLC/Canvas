import { Inline, Progress } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Inline align="center">
			<Progress aria-label="Export" variant="circular" value={40} />
			<Progress aria-label="Indexing" variant="circular" value={null} />
		</Inline>
	);
}
