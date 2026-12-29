export interface Span {
	start: number;
	end: number;
}

const [ahead, behind] = [8, 2];

export function spanOf(
	offset: number,
	extent: number,
	size: number,
	backwards = false,
): Span {
	const [above, below] = backwards ? [ahead, behind] : [behind, ahead];
	return {
		start: Math.max(0, Math.floor(offset / size) - above),
		end: Math.max(0, Math.ceil((offset + extent) / size)) + below,
	};
}

export function linesIn({ start, end }: Span, count: number, held: number) {
	const last = Math.min(end, count);
	const first = Math.min(start, Math.max(0, last - (end - start)));
	const lines = Array.from({ length: last - first }, (_, step) => first + step);
	if (held < 0 || held >= count || (held >= first && held < last)) return lines;
	return held < first ? [held, ...lines] : [...lines, held];
}
