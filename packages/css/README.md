# @lunarlabs/canvas-css

Framework-free CSS components for Canvas, built on the design tokens.

Part of [Canvas](../../README.md). Not yet published to npm.

## Install

There is no registry install yet. Inside this repository, build the stylesheets before importing them:

```sh
bun run --filter @lunarlabs/canvas-css build
```

This writes `dist/canvas.css` and `dist/canvas.min.css`.

## Usage

Import the stylesheet in your CSS:

```css
@import "@lunarlabs/canvas-css/canvas.css";
```

Then use the component classes in your markup:

```html
<button class="cv-button" type="button">Save changes</button>
<button class="cv-button cv-button--secondary" type="button">Cancel</button>
<button class="cv-button cv-button--danger cv-button--sm" type="button">Delete</button>
```

Light and dark follow `prefers-color-scheme`. Set `data-theme="light"` or `data-theme="dark"` on an ancestor, such as `<html>`, to choose one explicitly.

All rules sit in `canvas.*` cascade layers, so unlayered CSS in your project overrides them.

## Exports

| Path                   | Contents                                                   |
| ---------------------- | ---------------------------------------------------------- |
| `.` and `./canvas.css` | Full stylesheet: reset, tokens, base styles and components |
| `./canvas.min.css`     | The same stylesheet, minified                              |
