import reference from "../generated/reference.json";
import { examples } from "./examples";

export const components = reference.map(({ name, title, description }) => ({
	name,
	title,
	description,
	href: `/docs/react/${name}/`,
}));

export const repository = "https://github.com/LunarLabsLLC/Canvas";

export const sections = [
	{
		title: "Components",
		slug: "components",
		description:
			"Canvas UI for React and framework-free CSS components. Neither is on npm yet.",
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
			"Canvas Motion is still in development. Spring curves and durations are already available as tokens.",
	},
	{
		title: "Blocks",
		slug: "blocks",
		description:
			"Canvas Blocks will bring together complete page sections. Individual CSS components are available now.",
	},
	{
		title: "Studio",
		slug: "studio",
		description:
			"The Canvas playground is still in development. Try the live component previews on the home page.",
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

export const pages = [...guides, ...components, ...examples];
export const searchIndex = [...pages, ...sections];
export const install =
	"bun link @lunarlabs/canvas-tokens\nbun link @lunarlabs/canvas-themes\nbun link @lunarlabs/canvas-css";
