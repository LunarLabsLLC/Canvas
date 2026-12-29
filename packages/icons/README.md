# @lunarlabs/canvas-icons

Original SVG icons for Canvas, in five styles, with React and web component bindings.

Part of [Canvas](../../README.md). Not yet published to npm. The drawing rules are in [STANDARD.md](STANDARD.md).

## Install

There is no registry install yet. Inside this repository, build the package before importing from `dist/`:

```sh
bun run --filter @lunarlabs/canvas-icons build
```

## Usage

React: each icon is a named export in PascalCase, so `check` becomes `Check`.

```tsx
import { Check } from "@lunarlabs/canvas-icons/react";

export function Saved() {
	return <Check variant="solid" size={20} title="Saved" />;
}
```

Web component: importing the module registers the `cv-icon` element.

```ts
import "@lunarlabs/canvas-icons/web-component";
```

```html
<cv-icon name="check" variant="duotone" size="24" title="Done"></cv-icon>
```

Styles are `linear` (the default), `solid`, `duotone`, `rounded` and `sharp`. `size` defaults to 24. A `title` sets the accessible label in both bindings. Without one, React icons are `aria-hidden`.

## Exports

| Path              | Contents                                                                                 |
| ----------------- | ---------------------------------------------------------------------------------------- |
| `.`               | `icons` and `styles` data, plus the `IconName` and `IconVariant` types                   |
| `./react`         | One React component per icon                                                             |
| `./web-component` | Registers the `cv-icon` element                                                          |
| `./manifest.json` | Category, tags, aliases and styles for each icon                                         |
| `./*.svg`         | SVG sprite per style, such as `solid.svg`, and each icon file, such as `solid/check.svg` |
