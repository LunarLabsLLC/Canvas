export interface Point {
	x: number;
	y: number;
}

const slack = 6;

const turn = (a: Point, b: Point, c: Point) =>
	Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));

function inTriangle(a: Point, b: Point, c: Point, point: Point) {
	const turns = [turn(a, b, point), turn(b, c, point), turn(c, a, point)];
	return !(turns.includes(1) && turns.includes(-1));
}

const pullBack = (value: number, low: number, high: number) =>
	value + slack * Math.sign(value - Math.min(Math.max(value, low), high));

export function headsTo(
	{ left, right, top, bottom }: DOMRect,
	from: Point,
	point: Point,
) {
	const start = {
		x: pullBack(from.x, left, right),
		y: pullBack(from.y, top, bottom),
	};
	const corners = [
		{ x: left, y: top },
		{ x: right, y: top },
		{ x: right, y: bottom },
		{ x: left, y: bottom },
	];
	return corners.some((corner, index) =>
		inTriangle(start, corner, corners[(index + 1) % 4] as Point, point),
	);
}
