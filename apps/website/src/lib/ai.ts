export const checkout = "/tmp/Canvas";
const server = "npx -y @lunarlabs/canvas-mcp";

export const clients = [
	{
		name: "Claude Code",
		version: "2.1.358",
		lang: "bash",
		steps: "Run this in your project.",
		code: `claude mcp add canvas -- ${server}`,
	},
	{
		name: "Codex",
		version: "0.180.0",
		lang: "bash",
		steps: "Run this in any folder.",
		code: `codex mcp add canvas -- ${server}`,
	},
	{
		name: "Cursor CLI",
		version: "2026.12.23",
		lang: "json",
		steps:
			"Save this as `.cursor/mcp.json` in your project, then run `agent mcp enable canvas`.",
		code: `{
  "mcpServers": {
    "canvas": {
      "command": "npx",
      "args": ["-y", "@lunarlabs/canvas-mcp"]
    }
  }
}`,
	},
	{
		name: "Gemini CLI",
		version: "0.74.1",
		lang: "bash",
		steps:
			"Run this in any folder. Gemini CLI starts the server only in folders you trust.",
		code: `gemini mcp add --scope user canvas ${server}`,
	},
	{
		name: "OpenCode",
		version: "1.19.6",
		lang: "json",
		steps: "Save this as `opencode.json` in your project.",
		code: `{
  "mcp": {
    "canvas": {
      "type": "local",
      "command": ["npx", "-y", "@lunarlabs/canvas-mcp"]
    }
  }
}`,
	},
] as const;

export const tools = [
	{
		name: "search",
		returns:
			"Components, CSS, blocks, motion, themes and icons that match a name, purpose or tag",
	},
	{
		name: "get_item",
		returns:
			"Example code, props, keyboard support, accessibility pattern and dependencies",
	},
	{
		name: "get_install_command",
		returns: "The `canvas add` command for the named items",
	},
	{ name: "get_icon", returns: "The SVG of an icon in one of five styles" },
	{
		name: "generate_theme",
		returns:
			"A light and dark theme made from an accent colour, with its contrast measurements",
	},
];

const copySkill = (folder: string) =>
	`mkdir -p ${folder}\ncp -r ${checkout}/skills/canvas ${folder}/`;

export const skills = [
	{ clients: "Claude Code", code: copySkill(".claude/skills") },
	{
		clients: "Codex, Gemini CLI and OpenCode",
		code: copySkill(".agents/skills"),
	},
];
