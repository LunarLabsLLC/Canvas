# @lunarlabs/canvas-tokens

Design tokens for Canvas as CSS variables, JSON, TypeScript and Tailwind presets.

Part of [Canvas](../../README.md).

## Install

```sh
npm install @lunarlabs/canvas-tokens
```

## Usage

Import the stylesheet to get the tokens as CSS custom properties:

```css
@import "@lunarlabs/canvas-tokens/tokens.css";

.panel {
	padding: var(--cv-space-4);
	border-radius: var(--cv-radius-md);
	background: var(--cv-color-surface);
	color: var(--cv-color-text-primary);
}
```

Read token values in TypeScript:

```ts
import { palette } from "@lunarlabs/canvas-tokens";

const brand = palette.primary[600].hex;
```

## Exports

| Path                   | Contents                                                                           |
| ---------------------- | ---------------------------------------------------------------------------------- |
| `.`                    | Typed colour, space, radius, shadow, motion and type scales, plus the CSS emitters |
| `./tokens.css`         | Every token as a CSS custom property                                               |
| `./tokens.json`        | Design tokens as JSON                                                              |
| `./tokens-studio.json` | Design tokens in the Tokens Studio format                                          |
| `./tailwind.css`       | Tailwind `@theme` block that maps tokens to utilities                              |
| `./tailwind-preset`    | Tailwind preset built from the same tokens                                         |
