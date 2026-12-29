import type { CSSProperties } from "react";

export const visuallyHidden: CSSProperties = {
	position: "absolute",
	inlineSize: 1,
	blockSize: 1,
	margin: 0,
	padding: 0,
	border: 0,
	overflow: "hidden",
	clipPath: "inset(50%)",
	whiteSpace: "nowrap",
};
