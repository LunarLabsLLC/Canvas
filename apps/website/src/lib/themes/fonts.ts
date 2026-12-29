interface FontChoice {
	label: string;
	stack: string[];
	source?: string;
}

const manrope: FontChoice = {
	label: "Manrope",
	stack: ["Manrope", "system-ui", "sans-serif"],
	source: "manrope",
};
const inter: FontChoice = {
	label: "Inter",
	stack: ["Inter", "system-ui", "sans-serif"],
	source: "inter",
};
const plexSans: FontChoice = {
	label: "IBM Plex Sans",
	stack: ["IBM Plex Sans", "system-ui", "sans-serif"],
	source: "ibm-plex-sans",
};
const sourceSerif: FontChoice = {
	label: "Source Serif 4",
	stack: ["Source Serif 4", "ui-serif", "serif"],
	source: "source-serif-4",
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
		},
		{
			label: "JetBrains Mono",
			stack: ["JetBrains Mono", "ui-monospace", "monospace"],
			source: "jetbrains-mono",
		},
		{ label: "System", stack: ["ui-monospace", "monospace"] },
	],
} satisfies Record<string, FontChoice[]>;
