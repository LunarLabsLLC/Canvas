export const backgrounds = {
	aurora: {
		name: "aurora",
		usage:
			"The three bands move at different depths. Use a lower speed for a large reading surface.",
		chromium: [0.291, 0.216, 0.218],
		firefox: [0.507, 0.734, 1.065],
	},
	"mesh-gradient": {
		name: "meshGradient",
		usage:
			"The gradient follows the primary ramp. Change the preview theme to see the colour stops move together.",
		chromium: [0.237, 0.226, 0.203],
		firefox: [0.392, 0.646, 0.985],
	},
	"animated-grid": {
		name: "animatedGrid",
		usage:
			"The grid keeps a 40 px pitch as its container grows. Only the highlights move.",
		chromium: [0.15, 0.124, 0.138],
		firefox: [0.315, 0.463, 0.781],
	},
	"particle-field": {
		name: "particleField",
		usage:
			"Choose a particle count or let quality set the density. Particles drift independently of pointer movement.",
		chromium: [0.163, 0.184, 0.246],
		firefox: [0.399, 0.56, 0.894],
	},
	noise: {
		name: "noise",
		usage:
			"The texture reuses a small tile. Set speed to zero for printed grain.",
		chromium: [0.128, 0.125, 0.132],
		firefox: [0.421, 0.613, 0.914],
	},
	"geometric-pattern": {
		name: "geometricPattern",
		usage:
			"The sails pivot in place. Adjacent rows follow the same wave at different times.",
		chromium: [0.499, 0.556, 0.589],
		firefox: [0.814, 1.012, 1.388],
	},
	fluid: {
		name: "fluid",
		usage:
			"Speed changes the pace of the folds without changing the spacing at the edges.",
		chromium: [0.158, 0.146, 0.12],
		firefox: [0.962, 1.237, 1.777],
	},
	shader: {
		name: "shader",
		usage:
			"A static CSS gradient takes over if WebGL2 is unavailable or the context is lost. Motion resumes when the context returns.",
		chromium: [0.121, 0.091, 0.069],
		firefox: [0.129, 0.166, 0.138],
	},
} as const;
