<picture>
	<source media="(prefers-color-scheme: dark)" srcset="brand/logo/dark.svg">
	<img src="brand/logo/light.svg" alt="Canvas" width="240">
</picture>

# Canvas

Everything you need to build something beautiful.

Canvas is a free, open-source library of React and CSS components, icons, motion effects, themes and page blocks for your projects. Try them in [Canvas Studio](apps/playground) or add the source to your project with the [Canvas CLI](packages/cli/README.md).

Made by LunarLabs.

## Packages

| Package                                                     | Path                | What it is                                                                                             | npm                                                             |
| ----------------------------------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| [`@lunarlabs/canvas-tokens`](packages/tokens/README.md)     | `packages/tokens`   | Colour, type, space, radius, shadow and motion tokens as CSS variables, JSON, TypeScript and Tailwind. | [npm](https://www.npmjs.com/package/@lunarlabs/canvas-tokens)   |
| [`@lunarlabs/canvas-css`](packages/css/README.md)           | `packages/css`      | Framework-free CSS components built on the tokens.                                                     | [npm](https://www.npmjs.com/package/@lunarlabs/canvas-css)      |
| [`@lunarlabs/canvas-icons`](packages/icons/README.md)       | `packages/icons`    | Original SVG icons with React and web component bindings.                                              | [npm](https://www.npmjs.com/package/@lunarlabs/canvas-icons)    |
| [`@lunarlabs/canvas-ui`](packages/ui/README.md)             | `packages/ui`       | Accessible React components styled by the Canvas CSS.                                                  | [npm](https://www.npmjs.com/package/@lunarlabs/canvas-ui)       |
| [`@lunarlabs/canvas-themes`](packages/themes/README.md)     | `packages/themes`   | Contrast-checked themes and a builder for custom ones.                                                 | [npm](https://www.npmjs.com/package/@lunarlabs/canvas-themes)   |
| [`@lunarlabs/canvas-motion`](packages/motion/README.md)     | `packages/motion`   | Motion primitives, text effects and animated backgrounds.                                              | [npm](https://www.npmjs.com/package/@lunarlabs/canvas-motion)   |
| [`@lunarlabs/canvas-blocks`](packages/blocks/README.md)     | `packages/blocks`   | Page sections for React and HTML.                                                                      | [npm](https://www.npmjs.com/package/@lunarlabs/canvas-blocks)   |
| [`@lunarlabs/canvas-registry`](packages/registry/README.md) | `packages/registry` | Machine-readable index of Canvas source files and dependencies.                                        | [npm](https://www.npmjs.com/package/@lunarlabs/canvas-registry) |
| [`@lunarlabs/canvas`](packages/cli/README.md)               | `packages/cli`      | Command-line installer for adding source files to your project.                                        | [npm](https://www.npmjs.com/package/@lunarlabs/canvas)          |
| [`@lunarlabs/canvas-mcp`](packages/mcp/README.md)           | `packages/mcp`      | Read-only MCP server for components, icons, themes and their documentation.                            | [npm](https://www.npmjs.com/package/@lunarlabs/canvas-mcp)      |

Install a library with your package manager:

```sh
npm install @lunarlabs/canvas-ui
```

Or add source files you own with the CLI:

```sh
npx @lunarlabs/canvas init
npx @lunarlabs/canvas add button
```

## Local development

Canvas uses Bun. The version is pinned in `package.json` under `packageManager`: Bun 1.4.4.

```sh
bun install --frozen-lockfile --ignore-scripts
bun run build
bun run test
bun run lint
```

`bun run build` builds every package and the website in `apps/website`. `bun run lint` runs Biome across the repository.

## Repository layout

The directory layout and the rules for each area are in the layout table of [AGENTS.md](AGENTS.md#layout).

## Contributing and security

- [Contributing guide](CONTRIBUTING.md): setup, branches, commit format and pull requests.
- [Security policy](SECURITY.md): how to report a vulnerability.

## License

Canvas is licensed under the [LunarLabs Open Source License](LICENSE).
