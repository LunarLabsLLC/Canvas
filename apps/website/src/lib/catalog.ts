import { examples } from "./examples";
export const repository = "https://github.com/LunarLabsLLC/Canvas";

export const sections = [
	{
		title: "Components",
		slug: "components",
		description:
			"The React component library is in progress. The framework-free CSS components are ready to try.",
	},
	{
		title: "Icons",
		slug: "icons",
		description:
			"Browse the SVG collection by category and compare all five styles.",
	},
	{
		title: "Motion",
		slug: "motion",
		description:
			"The motion library is in progress. Spring curves and durations are already available as tokens.",
	},
	{
		title: "Blocks",
		slug: "blocks",
		description:
			"Full page sections are in progress. Start with individual CSS components today.",
	},
	{
		title: "Studio",
		slug: "studio",
		description:
			"The Canvas playground is in progress. Try the live component previews on the home page.",
	},
].map((section) => ({ ...section, href: `/${section.slug}/` }));

export const guides = [
	{
		title: "Installation",
		href: "/docs/",
		description:
			"Build Canvas from source and link the packages to a local project.",
	},
	{
		title: "Tokens",
		href: "/docs/tokens/",
		description:
			"Find the CSS variables for colours, type, spacing, radius and motion.",
	},
	{
		title: "Themes",
		href: "/docs/themes/",
		description:
			"Follow the system appearance, choose a built-in theme or create your own.",
	},
] as const;

export const navigation = [
	...sections.slice(0, 3),
	guides[2],
	...sections.slice(3),
	{ title: "Docs", href: "/docs/" },
];

export const pages = [...guides, ...examples];
export const searchIndex = [...pages, ...sections];
export const install =
	"bun link @lunarlabs/canvas-tokens @lunarlabs/canvas-themes @lunarlabs/canvas-css";
