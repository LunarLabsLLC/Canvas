# Canvas registry

A JSON file for every Canvas component, CSS component, icon set and theme, with its source code and everything it needs. The `canvas` command installs from it.

`bun run build` reads the other packages in this repository and writes:

| File                          | Contents                                   |
| ----------------------------- | ------------------------------------------ |
| `dist/registry/index.json`    | Every item without its file contents       |
| `dist/registry/registry.json` | The same index under the name shadcn reads |
| `dist/registry/<name>.json`   | One item, such as `button` or `css/button` |

The formats are in `schema/index.json` and `schema/item.json`.

## Adding a component

Add its source to `packages/ui` or `packages/css`, then its title, description and accessibility notes to `src/metadata`. The build stops if either one is missing. Imports, npm packages, styles and tokens are read from the source.

## Use with shadcn

Items follow the [shadcn item schema](https://ui.shadcn.com/schema/registry-item.json). The website serves them under `/r`, at the `registry` address in `origins.json`. To install them with shadcn, add the namespace to `components.json` with the address of that site or of your own copy of `dist/registry`:

```json
{
	"registries": {
		"@canvas": "https://example.com/r/{name}.json"
	}
}
```

Then run `npx shadcn add @canvas/button`. Components land in the same folders as with the `canvas` command. Tested with shadcn 4.24.1.

These parts differ:

- An item URL also needs the `@canvas` namespace when the item has dependencies.
- shadcn doesn't import the styles. It lists the files, and you import them in your global stylesheet.
- With Tailwind CSS 4, start that stylesheet with `@layer theme, base, canvas, components, utilities;`. It places Canvas above Tailwind's reset and below its utilities.
- Themes are CSS files that use Canvas variables. They don't set shadcn's `cssVars`.
- `meta` holds the Canvas type, version, frameworks, accessibility notes, styles, tokens and peer dependencies. The shadcn schema leaves its contents open.
- The shadcn schema accepts any package version and any target path. Canvas items use exact versions, and their targets start with `@components/` or `@lib/`.
