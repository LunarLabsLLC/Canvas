# @lunarlabs/canvas-themes

Contrast-checked themes for Canvas, and a builder for custom ones.

Part of [Canvas](../../README.md). Not yet published to npm.

## Install

There is no registry install yet. Inside this repository, build the package before importing from `dist/`:

```sh
bun run --filter @lunarlabs/canvas-themes build
```

## Built-in themes

`light`, `dark`, `oled`, `oled-true-black`, `high-contrast-light` and `high-contrast-dark`.

## Usage

```ts
import { createTheme, themeCss } from "@lunarlabs/canvas-themes";

const teal = createTheme({ name: "teal", accent: "#007b72" });

export const tealCss = themeCss(teal);
```

`themeCss` returns a rule for `[data-theme="teal"]`. Add it to a stylesheet, then set `data-theme="teal"` on an element to apply it.

`createTheme` options:

- `name`: lowercase kebab-case, required.
- `base`: a built-in theme to start from. Defaults to `light`.
- `accent`: the brand colour as hex or OKLCH. It replaces the primary ramp and must be opaque.
- `neutral`: `{ hue, strength }` for the greys. Hue is from 0 to 360. Strength is from 0 (no tint) to 4, and 1 is the Canvas tint.
- `radiusScale`: from 0 to 4, multiplies the radius tokens.
- `density`: a density name from the tokens, such as `compact`.
- `fonts`: family stacks for `heading`, `body` or `mono`.
- `colors`: single semantic colours, such as `{ "text-secondary": "#495b5d" }`.

## Export a theme family

`exportTheme` takes the same options without `base` and returns `{ filename, content }`. Light and dark are always included. Add others with `variants`, and set `colors` per theme.

```ts
import { exportTheme } from "@lunarlabs/canvas-themes";

const { filename, content } = exportTheme(
	{ name: "studio", accent: "#1f4fd8", variants: ["oled"] },
	"css",
);
```

| Format            | File                        | Contents                                                      |
| ----------------- | --------------------------- | ------------------------------------------------------------- |
| `css`             | `studio.css`                | CSS variables, to load after the Canvas stylesheet            |
| `design-tokens`   | `studio.tokens.json`        | Design Tokens Community Group JSON, which `importTheme` reads |
| `tokens-studio`   | `studio.tokens-studio.json` | JSON for the Tokens Studio plugin                             |
| `tailwind`        | `studio.tailwind.css`       | Tailwind 4 `@theme` block, to import after `tailwindcss`      |
| `tailwind-preset` | `studio.tailwind-preset.js` | Tailwind 3 preset                                             |
| `typescript`      | `studio.ts`                 | An object with every value resolved                           |

`importTheme(json)` restores the settings from a `design-tokens` file. It throws with a reason when the file is not valid. Tokens edited by hand are not kept: their paths are returned in `changedTokens`.

`parseThemeSettings(value)` validates settings from an untrusted source. `presets` holds five starting points: `canvas`, `cobalt`, `ember`, `moss` and `mono`.

## Check contrast

```ts
import {
	checkContrast,
	createTheme,
	fixContrast,
} from "@lunarlabs/canvas-themes";

const options = {
	name: "studio",
	colors: { "text-secondary": "#c8c8c8" },
} as const;
const theme = createTheme(options);

const failing = checkContrast(theme).filter(({ passes }) => !passes);
const colors = { ...options.colors, ...fixContrast(theme) };
const fixed = createTheme({ ...options, colors });
```

`checkContrast` measures every text, control border and focus ring colour on each surface it is used on. Each result has the pair, its `ratio` and the `required` ratio from WCAG 2.2: 4.5 for text and 3 for controls and focus rings. High-contrast themes need 7 for text and 4.5 for controls. Borders that only decorate have no minimum outside high-contrast themes.

`fixContrast` returns the colours to change. It adjusts the lightness of the text or line first. If no lightness passes, it switches to black or white and adjusts the surface too.

## Exports

| Path           | Contents                                                                        |
| -------------- | ------------------------------------------------------------------------------- |
| `.`            | The functions above, `themes`, `themeNames`, `themesCss`, `systemCss` and types |
| `./system.css` | Light and dark, following `prefers-color-scheme`                                |
| `./themes.css` | System light and dark, plus every other built-in theme                          |
| `./<name>.css` | One built-in theme, such as `./dark.css` or `./oled-true-black.css`             |
