export type Reading = number | null | undefined;

export interface Scale {
	ticks: number[];
	place(value: number): number;
}

export const isReading = (value: Reading): value is number =>
	Number.isFinite(value);

const round = (value: number, digits = 12) => Number(value.toPrecision(digits));

function stepFor(range: number) {
	const rough = range / 4;
	const power = 10 ** Math.floor(Math.log10(rough));
	const sizes = power < 10 ? [1, 2, 5, 10] : [1, 2, 2.5, 5, 10];
	return round((sizes.find((size) => size * power >= rough) ?? 10) * power);
}

export function scaleFor(values: readonly number[]): Scale {
	const wanted = values.length > 0 ? values : [0, 1];
	const low = Math.min(...wanted);
	const high = Math.max(...wanted);
	const flat = low === high;
	const from = flat ? Math.min(low, 0) : low;
	const to = flat ? Math.max(high, 0) || Number(high === 0) : high;
	const step = stepFor(to - from);
	const first = Math.floor(round(from / step));
	const last = Math.ceil(round(to / step));
	const ticks = Array.from({ length: last - first + 1 }, (_, index) =>
		round((first + index) * step),
	);
	const base = first * step;
	const range = (last - first) * step;
	return {
		ticks,
		place: (value) => round(((value - base) / range) * 100, 5),
	};
}

export function labelStep(count: number, most = 7) {
	const least = Math.max(1, Math.ceil(count / most));
	const even = [0, 1, 2]
		.map((more) => least + more)
		.find((step) => (count - 1) % step === 0);
	return even ?? least;
}

export interface Point {
	x: number;
	y: number;
}

export function runsOf(points: readonly (Point | undefined)[]) {
	const runs: Point[][] = [];
	let run: Point[] | undefined;
	for (const point of points) {
		if (!point) run = undefined;
		else if (run) run.push(point);
		else {
			run = [point];
			runs.push(run);
		}
	}
	return runs;
}

const spot = ({ x, y }: Point) => `${x} ${round(100 - y, 5)}`;

export const linePath = (runs: readonly (readonly Point[])[]) =>
	runs
		.map((run) => `M${run.map(spot).join("L")}${run.length > 1 ? "" : "h0"}`)
		.join("");

export const areaPath = (
	runs: readonly (readonly Point[])[],
	baseline: number,
) =>
	runs
		.filter((run) => run.length > 1)
		.map((run) => {
			const start = { x: run[0]?.x ?? 0, y: baseline };
			const end = { x: run.at(-1)?.x ?? 0, y: baseline };
			return `M${[start, ...run, end].map(spot).join("L")}Z`;
		})
		.join("");
