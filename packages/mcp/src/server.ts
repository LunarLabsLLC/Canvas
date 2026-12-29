import { exportFormats, themeNames } from "@lunarlabs/canvas-themes";
import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod/v4";
import manifest from "../package.json";
import { type Data, iconStyles, itemTypes } from "./data";
import { find } from "./find";
import { drawIcon } from "./tools/icon";
import { installCommand } from "./tools/install";
import { describeItem } from "./tools/item";
import { generateTheme } from "./tools/theme";

const instructions =
	"Canvas is a design system with React and CSS components, page blocks, motion, icons and themes. Search it before writing a component. Read get_item before using one, and use only the props and classes it lists. This server only reads its bundled data. It never writes files or runs commands.";

const annotations = {
	readOnlyHint: true,
	destructiveHint: false,
	idempotentHint: true,
	openWorldHint: false,
};

const itemName = z
	.string()
	.max(64)
	.regex(/^[a-z][a-z0-9-]*(\/[a-z][a-z0-9-]*)?$/)
	.describe(
		"Registry name from search, such as button, css/card or block/sign-in",
	);

const reply = (...texts: string[]) => ({
	content: texts.map((text) => ({ type: "text" as const, text })),
});

export function createServer(data: Data) {
	const server = new McpServer(
		{ name: "canvas", title: "Canvas", version: manifest.version },
		{ instructions },
	);

	server.registerTool(
		"search",
		{
			title: "Search Canvas",
			description:
				"Find components, CSS, blocks, motion, themes and icons by name, purpose or tag. Leave query empty to list a type.",
			annotations,
			inputSchema: z.strictObject({
				query: z.string().max(100).default("").describe("Words to look for"),
				type: z.enum(itemTypes).optional().describe("Only this type"),
				limit: z.int().min(1).max(100).default(20),
			}),
		},
		({ query, type, limit }) => {
			const matches = find(data, query, type);
			if (matches.length === 0)
				return reply(`Nothing matches "${query}". Try fewer or other words.`);
			const lines = matches
				.slice(0, limit)
				.map(
					(match) => `- ${match.name} (${match.type}): ${match.description}`,
				);
			return reply(
				`${matches.length} found, ${lines.length} shown.\n\n${lines.join("\n")}`,
			);
		},
	);

	server.registerTool(
		"get_item",
		{
			title: "Read about an item",
			description:
				"Get the reference for one component, CSS item, block, motion effect, theme or icon set: example code, props, keyboard, accessibility pattern and dependencies.",
			annotations,
			inputSchema: z.strictObject({ name: itemName }),
		},
		({ name }) => reply(describeItem(data, name)),
	);

	server.registerTool(
		"get_install_command",
		{
			title: "Get the install command",
			description:
				"Get the canvas CLI command that adds items to a project. The command is returned, not run.",
			annotations,
			inputSchema: z.strictObject({ names: z.array(itemName).min(1).max(20) }),
		},
		({ names }) => reply(installCommand(data, names)),
	);

	server.registerTool(
		"get_icon",
		{
			title: "Get an icon",
			description: "Get the SVG source of one icon by name or alias.",
			annotations,
			inputSchema: z.strictObject({
				name: z
					.string()
					.max(64)
					.regex(/^[a-z0-9][a-z0-9-]*$/)
					.describe("Icon name from search, such as arrow-right"),
				style: z.enum(iconStyles).default("linear"),
			}),
		},
		({ name, style }) => reply(...drawIcon(data, name, style)),
	);

	server.registerTool(
		"generate_theme",
		{
			title: "Generate a theme",
			description:
				"Build a light and dark theme from an accent colour and measure its contrast. The theme is returned as text, not saved.",
			annotations,
			inputSchema: z.strictObject({
				accent: z.string().max(64).describe("Opaque hex or oklch() colour"),
				name: z
					.string()
					.max(64)
					.regex(/^[a-z][a-z0-9-]*$/)
					.default("custom"),
				neutral: z
					.strictObject({
						hue: z.number().min(0).max(360),
						strength: z.number().min(0).max(4),
					})
					.optional()
					.describe("Tint of the greys. Strength 0 is untinted, 1 is Canvas."),
				radiusScale: z.number().min(0).max(4).optional(),
				density: z.enum(["compact", "comfortable", "spacious"]).optional(),
				variants: z
					.array(z.enum(themeNames))
					.min(1)
					.max(themeNames.length)
					.optional()
					.describe("Built-in themes to include besides light and dark"),
				format: z.enum(exportFormats).default("css"),
			}),
		},
		({ format, ...settings }) => reply(...generateTheme(settings, format)),
	);

	return server;
}
