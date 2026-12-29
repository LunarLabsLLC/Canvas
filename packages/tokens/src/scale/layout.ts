export const space = {
	0: 0,
	1: 4,
	2: 8,
	3: 12,
	4: 16,
	5: 20,
	6: 24,
	8: 32,
	10: 40,
	12: 48,
	16: 64,
	20: 80,
	24: 96,
	32: 128,
} as const;

export const radius = {
	none: 0,
	xs: 2,
	sm: 4,
	md: 8,
	lg: 12,
	xl: 16,
	"2xl": 24,
	full: 9999,
} as const;

export const breakpoint = {
	sm: 640,
	md: 768,
	lg: 1024,
	xl: 1280,
	"2xl": 1536,
} as const;

export const zIndex = {
	base: 0,
	raised: 10,
	sticky: 100,
	dropdown: 200,
	overlay: 300,
	modal: 400,
	popover: 500,
	toast: 600,
	tooltip: 700,
} as const;

export const density = {
	compact: {
		"control-sm": 24,
		"control-md": 28,
		"control-lg": 36,
		"padding-sm": 8,
		"padding-md": 12,
		"padding-lg": 16,
		inset: 16,
		gap: 8,
	},
	comfortable: {
		"control-sm": 32,
		"control-md": 40,
		"control-lg": 48,
		"padding-sm": 12,
		"padding-md": 16,
		"padding-lg": 20,
		inset: 24,
		gap: 12,
	},
	spacious: {
		"control-sm": 40,
		"control-md": 48,
		"control-lg": 56,
		"padding-sm": 16,
		"padding-md": 20,
		"padding-lg": 24,
		inset: 32,
		gap: 16,
	},
} as const;

export type RadiusName = keyof typeof radius;
export type DensityName = keyof typeof density;
