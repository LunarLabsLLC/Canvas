# Canvas by LunarLabs

![Canvas identity with the folded C, custom wordmark, app icon, Lagoon palette and type specimens](previews/canvas.png)

## Artwork

Use the full logo at first mention. The two pieces of the **Turn** mark form a C. The diagonal cut repeats in the feet of both lowercase a’s. Keep the pieces together and use the outlined lettering as supplied.

| Asset    | Light ground                | Dark ground               | One colour                                                                                      | Minimum    |
| -------- | --------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------- | ---------- |
| Logo     | [Light](logo/light.svg)     | [Dark](logo/dark.svg)     | [Black](logo/black.svg) · [White](logo/white.svg) · [Inline](logo/currentColor.svg)             | 120px wide |
| Mark     | [Light](mark/light.svg)     | [Dark](mark/dark.svg)     | [Black](mark/black.svg) · [White](mark/white.svg) · [Inline](mark/currentColor.svg)             | 24px high  |
| Wordmark | [Light](wordmark/light.svg) | [Dark](wordmark/dark.svg) | [Black](wordmark/black.svg) · [White](wordmark/white.svg) · [Inline](wordmark/currentColor.svg) | 96px wide  |

Leave a quarter of the artwork’s height clear on every side. Never stretch, rotate, outline or retype the logo. Keep gradients off the lettering. Use the inline SVGs to inherit `currentColor`. Give the logo the accessible name “Canvas” when it stands alone and hide it from assistive technology when adjacent text gives the same name.

Use the [favicon](icons/favicon.svg) at 16px or the [32px PNG](icons/favicon-32.png) for a tab. Its wider cut preserves the gap at small sizes. The [app tile](icons/app-icon.svg) and opaque [180px](icons/favicon-180.png) and [512px](icons/favicon-512.png) exports leave corner masking to the platform.

[Compare every variant](previews/variants.png) · [See the other directions](explorations/README.md)

## Colour

Use [Lagoon](palette.json) for primary actions and selection. On white, use primary 600 (`#007B72`) with white text. On graphite (neutral 950), use primary 400 with neutral 950 text. Reserve gradients for artwork.

Pair status text with its meaning in words. Use step 700 on its matching 50 or 100 tint, and 300 on 900 or 950. See the [measured contrast table](contrast.md) for solid fills, muted text and both colour formats.

## Type and voice

Use [Manrope](https://github.com/google/fonts/tree/main/ofl/manrope) 700–800 for headings, [Inter](https://github.com/google/fonts/tree/main/ofl/inter) 400–600 for reading and controls, and [IBM Plex Mono](https://github.com/google/fonts/tree/main/ofl/ibmplexmono) 400 for code. All three are self-hostable under SIL OFL 1.1. Keep the corresponding licence with each font. The [type scale](typography.json) pairs each size with its line height, from 12/16 to 64/72 at a 16px root.

Write “Canvas by LunarLabs” on first reference and “Canvas” after that. Name the action and its object, such as “Copy SVG”. In errors, give the next step. “Choose a colour with more contrast” tells someone how to fix the selection.

## Rebuilding

From the repository root, run `bun brand/scripts/artwork.mjs` to export the SVGs and icons. Run `bun brand/scripts/previews.mjs` with the three fonts installed to render the sheets. Both commands use `rsvg-convert`. Run `bun brand/scripts/contrast.mjs` to check the palette.

See [section 4 of the LunarLabs licence](../LICENSE) for brand usage.
