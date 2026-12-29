# Canvas MCP server

Answers questions about Canvas for coding tools that speak the Model Context Protocol (MCP). It runs over stdio on Node.js 22.13 or later and works offline.

The package isn't on npm yet. Build it from this repository with `bun run build`, then start `packages/mcp/dist/canvas-mcp.js` with Node from your client:

```json
{
	"mcpServers": {
		"canvas": {
			"command": "node",
			"args": ["/path/to/Canvas/packages/mcp/dist/canvas-mcp.js"]
		}
	}
}
```

| Tool                  | What it returns                                                                     |
| --------------------- | ----------------------------------------------------------------------------------- |
| `search`              | Components, CSS, blocks, motion, themes and icons that match a name, purpose or tag |
| `get_item`            | Example code, props, keyboard support, accessibility pattern and dependencies       |
| `get_install_command` | The `canvas add` command for the named items                                        |
| `get_icon`            | The SVG of an icon in the `linear`, `solid`, `duotone`, `rounded` or `sharp` style  |
| `generate_theme`      | A light and dark theme made from an accent colour, with its contrast measurements   |

Every tool is read-only. The server reads the data file in its own folder, and never writes files, runs commands or uses the network.

## Data

`bun run build` collects the registry, the icons and the website's reference pages into `dist/data.json`. Rebuild after changing any of them.

The MCP SDK and Zod are bundled, so the package has no dependencies to install. Their licenses are in `dist/THIRD_PARTY_LICENSES`.
