import { Skeleton, Stack } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Stack gap={2} aria-busy="true">
			<Skeleton style={{ width: "40%", height: 20 }} />
			<Skeleton style={{ width: "100%", height: 14 }} />
			<Skeleton style={{ width: "80%", height: 14 }} />
		</Stack>
	);
}
