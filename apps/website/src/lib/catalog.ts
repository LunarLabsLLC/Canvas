import origins from "../../../../origins.json";
import blocks from "../generated/blocks.json";
import reference from "../generated/reference.json";
import { examples } from "./examples";
import { effects } from "./motion";

export const components = reference.map(({ name, title, description }) => ({
	name,
	title,
	description,
	href: `/docs/react/${name}/`,
}));

export const repository = "https://github.com/LunarLabsLLC/Canvas";
export const cdnLive = !origins.cdn.startsWith("http://localhost");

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
			"Try motion primitives and effects with adjustable quality and reduced motion.",
	},
	{
		title: "Blocks",
		slug: "blocks",
		description:
			"Preview responsive page sections and install their source with Canvas.",
	},
	{
		title: "Studio",
		slug: "studio",
		description:
			"Configure components, themes, motion and icons, then share a preview or export the source.",
	},
].map((section) => ({ ...section, href: `/${section.slug}/` }));

export const guides = [
	{
		title: "Installation",
		href: "/docs/",
		description:
			"Add source files to your project with the Canvas CLI or link the full CSS library.",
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
	{
		title: "AI tools",
		href: "/docs/ai/",
		description:
			"Connect a coding agent to the Canvas MCP server, install the skill or read the docs as Markdown.",
		headings: ["Build", "MCP server", "Clients", "Skill", "Markdown"],
	},
] as const;

export const themeEditor = {
	title: "Theme editor",
	href: "/themes/",
	description:
		"Set the accent, neutrals, radius, density and fonts, check contrast and export the theme.",
};

export const contributing = [
	{
		title: "Architecture",
		href: "/docs/contributing/architecture/",
		description:
			"How the packages depend on each other, what they export and where they are tested.",
		headings: [
			"Dependency direction",
			"Package names",
			"Entry points",
			"Runtimes",
			"Browsers",
		],
	},
	{
		title: "Component standard",
		href: "/docs/contributing/components/",
		description:
			"The files, props, states, tests and docs every Canvas component needs.",
		headings: [
			"File layout",
			"CSS and React",
			"Shared behaviour",
			"Naming and props",
			"States",
			"Keyboard and ARIA",
			"Theming",
			"Tests",
			"Registry metadata",
			"Docs data",
			"Size",
			"Definition of done",
		],
	},
	{
		title: "Accessibility baseline",
		href: "/docs/contributing/accessibility/",
		description:
			"The accessibility bar for components and apps, and how each part is checked.",
		headings: [
			"Targets",
			"Contrast",
			"Keyboard and focus",
			"Motion",
			"Forced colours",
			"Right to left",
			"Patterns",
			"Automated checks",
			"Manual review",
		],
	},
	{
		title: "Releases",
		href: "/docs/contributing/releases/",
		description:
			"How versions, npm packages and CDN files are made, and what turns publishing on.",
		headings: [
			"Versions",
			"Release files",
			"CDN files",
			"npm setup",
			"CDN setup",
		],
	},
	{
		title: "Package sizes",
		href: "/docs/contributing/sizes/",
		description:
			"The gzip size of every package and entry, and the budget that keeps it small.",
		headings: ["Packages", "Entries", "Budgets"],
	},
];

export const navigation = [
	...sections.slice(0, 3),
	{ ...themeEditor, title: "Themes" },
	...sections.slice(3),
	{ title: "Docs", href: "/docs/" },
];

export const pages = [
	...guides,
	...effects,
	...components,
	...examples,
	...contributing,
];
export const searchIndex = [
	...blocks.map(({ title, description, href }) => ({
		title,
		description,
		href,
	})),
	...pages,
	themeEditor,
	...sections.filter((section) => section.slug !== "motion"),
];
export const checkout = `git clone ${repository}.git
cd Canvas
bun install --frozen-lockfile --ignore-scripts
bun run --filter './packages/*' build`;
export const linkCli = "(cd packages/cli && bun link)";
export const install =
	"bun link @lunarlabs/canvas-tokens\nbun link @lunarlabs/canvas-themes\nbun link @lunarlabs/canvas-css";
