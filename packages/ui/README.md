# @lunarlabs/canvas-ui

Accessible React components for Canvas. Keyboard, focus and ARIA behaviour lives in `src/internal`; appearance comes from the Canvas tokens and CSS.

Part of [Canvas](../../README.md). Not yet published to npm.

## Install

There is no registry install yet. Inside this repository, build the package before importing from `dist/`:

```sh
bun run --filter @lunarlabs/canvas-ui build
```

The package needs React 19 or later.

## Usage

```tsx
import { Button } from "@lunarlabs/canvas-ui";
import "@lunarlabs/canvas-ui/styles.css";

export function SaveButton({ saving }: { saving: boolean }) {
	return <Button loading={saving}>Save changes</Button>;
}
```

`loading` shows a spinner, sets `aria-busy` and blocks clicks while the request runs.

## Components

Charts, data, forms, foundations, navigation and overlays. Each component is exported from the root entry and from its own subpath, such as `@lunarlabs/canvas-ui/button` or `@lunarlabs/canvas-ui/dialog`.

```tsx
import {
	Dialog,
	DialogContent,
	DialogTitle,
} from "@lunarlabs/canvas-ui/dialog";
```

## Large data grids

`DataGrid` draws only the rows near the view, and leaves sorting, filtering and the rows themselves to you. Give it a height, and keep `columns`, `rows` and `getRowId` stable between renders so scrolling stays cheap.

```tsx
<DataGrid
	aria-label="Requests"
	columns={columns}
	rows={rows}
	getRowId={getRowId}
	sort={sort}
	onSortChange={setSort}
	selectable
	style={{ maxBlockSize: "70vh" }}
/>;
```

It is tested with 100,000 rows. Browsers cap how tall an element can be, which sets the highest row count for each density:

| Density       | Chromium 161 | Firefox 162 |
| ------------- | ------------ | ----------- |
| `compact`     | 1,198,372    | 639,132     |
| `comfortable` | 838,861      | 447,392     |
| `spacious`    | 699,051      | 372,827     |

## Syntax colors

`CodeBlock` ships without a highlighter. Pass `highlight`, a function that returns colored tokens for a piece of code, and import the highlighter inside it so it loads with the first block:

```tsx
<CodeBlock
	code={source}
	language="typescript"
	highlight={(code, language) =>
		import("./highlight").then((module) => module.highlight(code, language))
	}
/>;
```

With [Shiki](https://shiki.style), `highlight.ts` looks like this. The `--cv-code-` prefix connects Shiki to the token colors in the Canvas styles, so code follows the theme:

```ts
import type { CodeHighlighter } from "@lunarlabs/canvas-ui/code-block";
import { createCssVariablesTheme, createHighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";

const languages = {
	json: () => import("shiki/langs/json.mjs"),
	typescript: () => import("shiki/langs/typescript.mjs"),
};

const highlighter = createHighlighterCore({
	themes: [
		createCssVariablesTheme({ name: "canvas", variablePrefix: "--cv-code-" }),
	],
	langs: [],
	engine: createJavaScriptRegexEngine(),
});

export const highlight: CodeHighlighter = async (code, language) => {
	const shiki = await highlighter;
	await shiki.loadLanguage(languages[language as keyof typeof languages]);
	return shiki.codeToTokens(code, { lang: language, theme: "canvas" }).tokens;
};
```

Measured with Shiki 4.8.3, minified and gzipped:

| Setup                                            | Before the first TypeScript block has color |
| ------------------------------------------------ | ------------------------------------------- |
| Core, JavaScript engine, languages on demand     | 80 kB                                       |
| Core, JavaScript engine, five languages built in | 114 kB                                      |
| Core, WebAssembly engine, languages on demand    | 222 kB                                      |

For pages rendered ahead of time, run the highlighter during the build and pass its result as `tokens`. The browser then loads no highlighter at all.

## Exports

| Path               | Contents                                                          |
| ------------------ | ----------------------------------------------------------------- |
| `.`                | Every component                                                   |
| `./<component>`    | One component module, such as `./button`, `./tabs` or `./tooltip` |
| `./styles.css`     | Canvas CSS, unminified                                            |
| `./styles.min.css` | The same stylesheet, minified                                     |
