export const examples = [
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
			"Use cv-input on an input or textarea. The field fills its container. A disabled field and an invalid field each have a distinct border treatment.",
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
			"Use cv-card alone for a flat surface. Add cv-card--elevated to raise it with a shadow. The active density sets the padding.",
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
].map((example) => ({
	...example,
	href: `/docs/css/${example.title.toLowerCase()}/`,
}));

export type Example = (typeof examples)[number];
