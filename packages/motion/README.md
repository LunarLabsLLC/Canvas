# @lunarlabs/canvas-motion

Motion primitives, text effects, interactions and backgrounds for the web, with optional React bindings.

Part of [Canvas](../../README.md). Not yet published to npm.

## Install

There is no registry install yet. Inside this repository, build the package before importing from `dist/`:

```sh
bun run --filter @lunarlabs/canvas-motion build
```

## Usage

Each effect takes an element. Effects that keep running return a function that stops them.

```ts
import { scrollReveal } from "@lunarlabs/canvas-motion";

const card = document.querySelector<HTMLElement>(".card");
const stop = card && scrollReveal(card);
```

In React, `useMotion` starts an effect on a ref and stops it on unmount:

```tsx
import { magnetic } from "@lunarlabs/canvas-motion";
import { useMotion } from "@lunarlabs/canvas-motion/react";
import { useRef } from "react";

export function Save() {
	const ref = useRef<HTMLButtonElement>(null);
	useMotion(ref, magnetic);
	return <button ref={ref}>Save</button>;
}
```

`@lunarlabs/canvas-motion/react` also exports `MotionConfig` and `Presence`. It needs React 19 or later; the rest works without React.

## Reduced motion and quality

Effects follow `prefers-reduced-motion`. Set `data-motion-quality` to `low`, `medium` or `high`, or `data-motion-reduced` to `system`, `always` or `never`, on any ancestor. `configureMotion` changes the defaults for the page.

## Exports

| Path         | Contents                                                    |
| ------------ | ----------------------------------------------------------- |
| `.`          | Every primitive and effect                                  |
| `./react`    | `MotionConfig`, `useMotion` and `Presence`                  |
| `./<effect>` | One effect, such as `./aurora`, `./counter` or `./magnetic` |
