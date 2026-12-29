export type CubicBezier = readonly [
	x1: number,
	y1: number,
	x2: number,
	y2: number,
];

export interface Spring {
	stiffness: number;
	damping: number;
	mass: number;
}

export const duration = {
	instant: 80,
	fast: 120,
	base: 200,
	slow: 320,
	slower: 480,
} as const;

export const ease = {
	standard: [0.2, 0, 0, 1],
	out: [0.16, 1, 0.3, 1],
	in: [0.7, 0, 0.84, 0],
	"in-out": [0.65, 0, 0.35, 1],
} as const satisfies Record<string, CubicBezier>;

export const spring = {
	snappy: { stiffness: 500, damping: 38, mass: 1 },
	smooth: { stiffness: 170, damping: 25, mass: 1 },
	bouncy: { stiffness: 400, damping: 20, mass: 1 },
} as const satisfies Record<string, Spring>;

export type DurationName = keyof typeof duration;
export type EaseName = keyof typeof ease;
export type SpringName = keyof typeof spring;
