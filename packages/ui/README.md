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

Data, forms, foundations, navigation and overlays. Each component is exported from the root entry and from its own subpath, such as `@lunarlabs/canvas-ui/button` or `@lunarlabs/canvas-ui/dialog`.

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

## Exports

| Path               | Contents                                                          |
| ------------------ | ----------------------------------------------------------------- |
| `.`                | Every component                                                   |
| `./<component>`    | One component module, such as `./button`, `./tabs` or `./tooltip` |
| `./styles.css`     | Canvas CSS, unminified                                            |
| `./styles.min.css` | The same stylesheet, minified                                     |
