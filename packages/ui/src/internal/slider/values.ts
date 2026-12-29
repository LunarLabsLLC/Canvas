export interface Scale {
	min: number;
	max: number;
	step: number;
	gap: number;
}

const tidy = (value: number) => Number(value.toFixed(10));

export const fraction = (value: number, { min, max }: Scale) =>
	max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0;

export function bounds(values: number[], index: number, scale: Scale) {
	const { min, max, step, gap } = scale;
	const last = tidy(min + Math.floor(tidy((max - min) / step)) * step);
	const [before, after] = [values[index - 1], values[index + 1]];
	return {
		low: before === undefined ? min : tidy(before + gap * step),
		high: after === undefined ? last : tidy(after - gap * step),
	};
}

export function moveThumb(
	values: number[],
	index: number,
	wanted: number,
	scale: Scale,
) {
	const { min, step } = scale;
	const { low, high } = bounds(values, index, scale);
	const snapped = tidy(min + Math.round((wanted - min) / step) * step);
	const moved = Math.max(low, Math.min(snapped, high));
	return values.map((value, other) => (other === index ? moved : value));
}

export function nearestThumb(values: number[], wanted: number) {
	const distances = values.map((value) => Math.abs(value - wanted));
	const closest = Math.min(...distances);
	const first = distances.indexOf(closest);
	return wanted > (values[first] ?? 0) ? distances.lastIndexOf(closest) : first;
}
