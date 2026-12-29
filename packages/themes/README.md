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
- `radiusScale`: from 0 to 4, multiplies the radius tokens.
- `density`: a density name from the tokens, such as `compact`.
- `fonts`: family stacks for `heading`, `body` or `mono`.

## Exports

| Path           | Contents                                                                      |
| -------------- | ----------------------------------------------------------------------------- |
| `.`            | `themes`, `createTheme`, `themeCss`, `themesCss`, `systemCss` and their types |
| `./system.css` | Light and dark, following `prefers-color-scheme`                              |
| `./themes.css` | System light and dark, plus every other built-in theme                        |
| `./<name>.css` | One built-in theme, such as `./dark.css` or `./oled-true-black.css`           |
