import type { CSSProperties } from "react";

export const vars = (
	values: CSSProperties & Record<`--${string}`, string | number>,
): CSSProperties => values;
