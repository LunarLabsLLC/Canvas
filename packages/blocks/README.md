# Canvas Blocks

`npx @lunarlabs/canvas add block/hero-editorial` copies React source and its Canvas dependencies. For plain HTML use `npx @lunarlabs/canvas add html/hero-editorial`. Run `npx @lunarlabs/canvas init` once first. Load the project's generated `canvas/canvas.css` once. Replace sample data and destinations before publishing.

## Adding a block

1. Create `src/<category>/<slug>/` under `marketing`, `application` or `developer-tools`. Use a unique slug and a default React export in `index.tsx` with typed sample props. Import Canvas UI components from their public subpaths.
2. Add `block.json` with the title, description, section, accessibility notes and an `html` flag. The registry derives component dependencies from imports. Scope `style.css` under a unique class and reuse `base.css`.
3. Use native controls for HTML. Run `bun run html` here to render each opted-in block to `index.html`. Leave interactive layouts that require a React state owner as React only.
4. Build the website and run `bun run screenshots` in `apps/website` with Chromium installed. Review the light and dark images at 1440 and 390 pixels before committing the folder.
