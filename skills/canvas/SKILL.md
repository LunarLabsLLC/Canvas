---

name: canvas
description: Build interfaces with Canvas, a free open-source component, icon and motion library. Covers the canvas CLI, registry items, React and CSS components, design tokens, themes and accessibility rules. Use when a project has canvas.json, @lunarlabs/canvas packages, cv- classes or --cv- variables, or when someone asks for Canvas components, blocks, icons, motion or themes.
---

# Canvas

The `canvas` command copies components into a project as source files the project owns. Look items up before using them. Never guess a prop, class, token or icon name.

## Workflow

1. Search before writing a component: `canvas search date`, or the `search` tool when the Canvas MCP server is connected.
2. Read the item's reference for its props, keyboard support and accessibility pattern. Use the `get_item` tool, or the Markdown pages listed in `/llms.txt` on a running Canvas website. Every page has one, such as `/docs/react/dialog.md`.
3. Preview the install with `canvas add dialog --dry-run`, then run it without the option.
4. Import from the installed files and use only what the reference lists.
5. Run `canvas doctor` and the project's own type check and tests.

## Set up the CLI

The packages aren't on npm yet. Clone the Canvas repository, build it, then start the CLI from the project that will use it:

```sh
bun install --frozen-lockfile --ignore-scripts
bun run build
node /path/to/Canvas/packages/cli/dist/canvas.js init
```

In this file, `canvas` stands for `node /path/to/Canvas/packages/cli/dist/canvas.js`.

`canvas init` detects Next.js, Astro, Vite with React or plain HTML and writes `canvas.json` and the base styles. It asks before writing. Without a terminal, show the user the plan from `canvas init --dry-run`, then pass `--yes`.

## Commands

| Command                          | Use it to                                                        |
| -------------------------------- | ---------------------------------------------------------------- |
| `canvas search date`             | Find items by name, title or description                         |
| `canvas list --type block`       | List one type: `ui`, `css`, `block`, `motion`, `theme` or `icon` |
| `canvas add button dialog`       | Install items with everything they depend on                     |
| `canvas diff button`             | Compare an installed item with the registry                      |
| `canvas update button --dry-run` | See what an update would change                                  |
| `canvas doctor`                  | Check settings, styles, packages and installed files             |

`canvas.lock.json` records the installed files. Commit it. `--force` on `canvas add` and `canvas update` replaces files the user has edited, so ask first.

## Item names

| Name                  | What it is                                  |
| --------------------- | ------------------------------------------- |
| `button`              | React component                             |
| `css/button`          | Its CSS, for projects without React         |
| `block/sign-in`       | A page section or screen in React           |
| `html/hero-editorial` | A page section in plain HTML                |
| `motion/text-reveal`  | Animation, animated component or background |
| `icons/linear`        | All icons in one style                      |
| `theme/oled`          | A theme                                     |

## Components

- After `canvas add`, import from the project's own files, such as `@/components/canvas/button`. The folder is set in `canvas.json`. Examples in the docs import from `@lunarlabs/canvas-ui`, which is for projects that link the packages.
- Compose the parts the reference shows. `Dialog` needs `DialogContent` and `DialogTitle`.
- To give a trigger the look of a button, pass `render={<Button />}` instead of nesting one button in another.
- In plain HTML, use the classes with native elements, such as `cv-button` on a `<button>`.
- The files belong to the project, so edit them when a prop doesn't cover the need. `canvas diff` shows the edits later.
- Icons come in `linear`, `solid`, `duotone`, `rounded` and `sharp`. Use one style across an interface. Get a single SVG with the `get_icon` tool.

## Tokens

Use semantic variables, because they follow the theme:

```css
.note {
	color: var(--cv-color-text-secondary);
	background: var(--cv-color-surface);
	border: 1px solid var(--cv-color-border);
	border-radius: var(--cv-radius-md);
	padding: var(--cv-space-4);
	font-size: var(--cv-text-sm);
}
```

- Don't write hex colours or pixel spacing where a token exists. The full list is in `/docs/tokens.md`.
- Don't use ramp steps such as `--cv-color-primary-600` for text or surfaces. They don't switch between light and dark.
- Pair a fill with its own text colour: `--cv-color-action-primary` with `--cv-color-on-action-primary`.
- Status colours come in sets, such as `--cv-color-error-fg`, `--cv-color-error-bg` and `--cv-color-error-border`.

## Themes

Canvas follows the device's light or dark setting. Set `data-theme` on the root or on a section to override it, with `light`, `dark`, `oled`, `oled-true-black`, `high-contrast-light` or `high-contrast-dark`. Set `data-density` to `compact`, `comfortable` or `spacious` for control sizes.

For a custom accent, use the `generate_theme` tool, or `createTheme` and `themeCss` from `@lunarlabs/canvas-themes`. Check the result with `checkContrast` and correct failures with `fixContrast`.

## Accessibility

Canvas aims for WCAG 2.2 level AA. No outside audit has been done, so don't claim conformance.

- Give every control a visible label or an `aria-label`. An icon button always needs one.
- Give every dialog a title, and every form control a `Field` with a `FieldLabel`.
- Keep the keyboard support the reference lists. Everything a pointer can do needs a keyboard path.
- Don't remove the focus outline. Focus returns to the control that opened a layer.
- Text needs 4.5:1 contrast. Focus rings and control borders need 3:1.
- Pointer targets are at least 24 by 24 pixels.
- Don't rely on colour alone. Add text or an icon to a status.
- Under `prefers-reduced-motion: reduce`, remove movement and scaling.
- Use logical properties such as `margin-inline-start` so layouts work right to left.

## Content

- Blocks contain sample text, names and figures. Replace all of it with content the user supplied.
- Never invent statistics, customer names, testimonials, ratings or benchmark results. If a section needs one and the user gave none, leave the section out or ask.
- Don't describe a Canvas feature, prop or variant that its reference doesn't list.
