interface FontChoice {
	label: string;
	stack: string[];
	source?: string;
	weights?: number[];
}

const textWeights = [400, 500, 600, 800];

const manrope: FontChoice = {
	label: "Manrope",
	stack: ["Manrope", "system-ui", "sans-serif"],
	source: "manrope",
	weights: textWeights,
};
const inter: FontChoice = {
	label: "Inter",
	stack: ["Inter", "system-ui", "sans-serif"],
	source: "inter",
	weights: textWeights,
};
const plexSans: FontChoice = {
	label: "IBM Plex Sans",
	stack: ["IBM Plex Sans", "system-ui", "sans-serif"],
	source: "ibm-plex-sans",
	weights: [400, 500, 600, 700],
};
const sourceSerif: FontChoice = {
	label: "Source Serif 4",
	stack: ["Source Serif 4", "ui-serif", "serif"],
	source: "source-serif-4",
	weights: textWeights,
};
const system: FontChoice = {
	label: "System",
	stack: ["system-ui", "sans-serif"],
};

export const fontChoices = {
	heading: [manrope, inter, plexSans, sourceSerif, system],
	body: [inter, manrope, plexSans, sourceSerif, system],
	mono: [
		{
			label: "IBM Plex Mono",
			stack: ["IBM Plex Mono", "ui-monospace", "monospace"],
			source: "ibm-plex-mono",
			weights: [400],
		},
		{
			label: "JetBrains Mono",
			stack: ["JetBrains Mono", "ui-monospace", "monospace"],
			source: "jetbrains-mono",
			weights: [400],
		},
		{ label: "System", stack: ["ui-monospace", "monospace"] },
	],
} satisfies Record<string, FontChoice[]>;

export function nearestWeight(weights: number[], wanted: number) {
	const heavier = weights.find((weight) => weight >= wanted);
	const lighter = weights.findLast((weight) => weight < wanted);
	if (wanted > 500) return heavier ?? lighter;
	if (wanted < 400 || (heavier ?? 501) > 500) return lighter ?? heavier;
	return heavier;
}
