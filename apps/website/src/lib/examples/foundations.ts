import type { Entry } from "./entry";

export const foundations: Entry[] = [
	{
		title: "Button",
		description:
			"Trigger an action with a primary, secondary, ghost or danger button.",
		code: `<button class="cv-button" type="button">Save</button>
<button class="cv-button cv-button--secondary" type="button">Duplicate</button>
<button class="cv-button cv-button--ghost" type="button">Cancel</button>
<button class="cv-button cv-button--danger" type="button">Delete</button>`,
		usage:
			"Use the base class for the main action. Add cv-button--sm or cv-button--lg to change its size. Use the native disabled attribute to prevent activation.",
		access:
			'Give each action a clear name. Use type="button" for actions that shouldn’t submit a form. Use a link for navigation.',
	},
	{
		title: "Input",
		description:
			"Style text fields and multi-line text areas with the same class.",
		code: `<label>
  Project name
  <input class="cv-input" type="text" name="project" placeholder="Sketchbook…" />
</label>`,
		usage:
			"Use cv-input on an input or textarea. The field fills its container. A disabled field and an invalid field each have a distinct border treatment. Add cv-input--auto to a textarea so it grows with its text where field-sizing works, and set --rows for its smallest height.",
		access:
			"Use a visible label. On validation failure, set aria-invalid to true and associate an error message with the field using aria-describedby.",
	},
	{
		title: "Badge",
		description: "Label an item with a short status or category.",
		code: `<span class="cv-badge">Draft</span>
<span class="cv-badge cv-badge--success">Published</span>
<span class="cv-badge cv-badge--warning">Pending</span>
<span class="cv-badge cv-badge--error">Failed</span>
<span class="cv-badge cv-badge--info">In review</span>`,
		usage:
			"The base badge uses a neutral background. Choose success, warning, error or info to describe a state.",
		access:
			"Include the status in text so it remains clear without colour. Keep a static badge out of the tab order.",
	},
	{
		title: "Card",
		description: "Group related content on a bordered surface.",
		code: `<article class="cv-card cv-card--elevated">
  <h3>Field notes</h3>
  <p>Sketches from the coast.</p>
</article>`,
		usage:
			"Use cv-card alone for a flat surface. Add cv-card--elevated to raise it with a shadow. The active density sets the padding. Add a class from cv-card--padding-0 to cv-card--padding-32 to use a spacing step.",
		access:
			"Use article for self-contained content. Match the heading level to the surrounding document and give any actions their own buttons or links.",
	},
	{
		title: "Divider",
		description:
			"Separate adjacent sections with a horizontal or vertical rule.",
		code: `<div>
  <p>Project details</p>
  <hr class="cv-divider" />
  <p>Sharing settings</p>
</div>`,
		usage:
			"A divider stretches across its container. For a visual separator in a flex row, add cv-divider--vertical to a span with the base class.",
		access:
			'Use hr for a thematic break. Hide a purely decorative divider from assistive technology with aria-hidden="true".',
	},
	{
		title: "Link",
		description: "Make a destination stand out in running text.",
		code: `<p>Read the <a class="cv-link" href="/docs/">installation guide</a>.</p>`,
		usage:
			"Apply cv-link to an anchor with an href. Its underline thickens on hover.",
		access:
			"Use words that describe where the link goes. Keep the underline so the link is identifiable without colour.",
	},
	{
		title: "Kbd",
		description: "Show the keys that make up a keyboard shortcut.",
		code: `<p>Search with <kbd class="cv-kbd">Ctrl</kbd> + <kbd class="cv-kbd">K</kbd></p>`,
		usage:
			"Wrap each key in a kbd element. The class styles the key label. Register the shortcut separately.",
		access:
			"Name the action next to the keys. Provide a visible control for people who can’t use the shortcut.",
	},
	{
		title: "Spinner",
		description: "Indicate that an operation is still running.",
		code: `<span class="cv-spinner" aria-hidden="true"></span>
<span role="status">Saving changes…</span>`,
		usage:
			"The spinner inherits the current colour and scales with the font size. With reduced motion it pulses instead of rotating.",
		access:
			"Hide the spinning shape from screen readers. Put the status in text and replace it with the outcome when the operation finishes.",
	},
	{
		title: "Skeleton",
		description: "Reserve space for content while it loads.",
		code: `<div aria-busy="true" aria-label="Loading notes" role="region">
  <span class="cv-skeleton" style="width: 12rem"></span>
  <span class="cv-skeleton" style="width: 8rem; margin-top: 0.5rem"></span>
</div>`,
		usage:
			"Set the width and height to match the expected content. Skeletons fill the available width by default and stop pulsing with reduced motion.",
		access:
			"Mark the loading region as busy. Replace the placeholder with content and clear aria-busy when loading finishes.",
	},
	{
		title: "Scroll edges",
		classes: ["cv-scroll-edges"],
		description: "Show that wide content continues past the edge.",
		code: `<div class="cv-scroll-edges" data-overflow-end>
  <div role="region" aria-label="Request log" tabindex="0" style="overflow: auto; white-space: nowrap">
    2026-12-29T09:42:18Z edge-router fra-1 GET /v1/deployments?limit=100&amp;status=live 200 18 ms 9d3d41c
  </div>
</div>`,
		usage:
			"Wrap the scroll area and add data-overflow-start or data-overflow-end while there is hidden content on that side. A short script on the scroll event keeps them current.",
		access:
			"Keep the scroll area itself focusable and named, so arrow keys can move it.",
	},
	{
		title: "Text",
		classes: ["cv-text", "cv-heading"],
		description: "Set body copy and headings from the type scale.",
		code: `<div>
  <h3 class="cv-heading cv-text--2xl">Release notes</h3>
  <p class="cv-text cv-text--sm cv-text--secondary">Three changes since the last version.</p>
</div>`,
		usage:
			"Use cv-heading for headings and cv-text for everything else. Sizes run from cv-text--xs to cv-text--6xl. Weight, colour, cv-text--numeric and cv-text--truncate are separate modifiers.",
		access:
			"Choose the heading element by its place in the document outline, then pick the size. Colour alone shouldn’t carry success, warning or error meaning.",
	},
	{
		title: "Glyph",
		description: "Draw the small interface symbols used inside components.",
		code: `<span class="cv-glyph cv-glyph--search" role="img" aria-label="Search"></span>
<span class="cv-glyph cv-glyph--success" role="img" aria-label="Success"></span>
<span class="cv-glyph cv-glyph--warning" role="img" aria-label="Warning"></span>
<span class="cv-glyph cv-glyph--error" role="img" aria-label="Error"></span>`,
		usage:
			"Choose the symbol with cv-glyph--check, cv-glyph--close, cv-glyph--down, cv-glyph--forward, cv-glyph--back, cv-glyph--search, cv-glyph--show, cv-glyph--hide, cv-glyph--copy, cv-glyph--wrap, cv-glyph--sidebar, cv-glyph--table, cv-glyph--info, cv-glyph--success, cv-glyph--warning or cv-glyph--error. A glyph takes the current text colour. Forward, back and sidebar mirror in right-to-left text.",
		access:
			'Hide a decorative glyph with aria-hidden="true". A glyph that stands alone needs role="img" and a label.',
	},
	{
		title: "Avatar",
		description: "Show a person as an image or their initials.",
		code: `<span class="cv-avatar cv-avatar--sm" role="img" aria-label="Ada Byron">AB</span>
<span class="cv-avatar" role="img" aria-label="Grace Hopper">GH</span>
<span class="cv-avatar cv-avatar--lg" role="img" aria-label="Alan Turing">AT</span>`,
		usage:
			"Put initials inside the avatar. Add an img after them to cover the initials once it loads, and remove it if loading fails. Choose cv-avatar--sm or cv-avatar--lg to change the size.",
		access:
			'Name the person on the avatar with role="img" and aria-label, and give the inner image an empty alt. Hide the avatar when the name is written beside it.',
	},
	{
		title: "Progress",
		classes: ["cv-progress", "cv-progress-fill"],
		description: "Show how far a task has got, as a bar or a ring.",
		code: `<div class="cv-progress" role="progressbar" aria-label="Upload" aria-valuemin="0" aria-valuemax="100" aria-valuenow="60" style="--progress: 60">
  <span class="cv-progress-fill"></span>
</div>
<div class="cv-progress cv-progress--circular" role="progressbar" aria-label="Sync" aria-valuemin="0" aria-valuemax="100" aria-valuenow="75" style="--progress: 75">
  <svg viewBox="0 0 32 32" aria-hidden="true">
    <circle cx="16" cy="16" r="14" pathLength="100" />
    <circle cx="16" cy="16" r="14" pathLength="100" />
  </svg>
</div>`,
		usage:
			"Set the progress custom property from 0 to 100 and keep aria-valuenow in step. Leave out aria-valuenow for work of unknown length, and the bar or ring animates on its own.",
		access:
			"Name each progress bar. Announce completion in text, since a changing value isn’t read out by itself.",
	},
];
