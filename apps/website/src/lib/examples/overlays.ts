import type { Entry } from "./entry";

export const overlays: Entry[] = [
	{
		title: "Menu",
		classes: [
			"cv-menu",
			"cv-menu-area",
			"cv-menu-item",
			"cv-menu-item-text",
			"cv-menu-label",
			"cv-menu-separator",
			"cv-menu-shortcut",
			"cv-menu-status",
		],
		description: "List actions in a floating panel.",
		code: `<button class="cv-button cv-button--secondary" type="button" popovertarget="actions" aria-haspopup="menu">Actions</button>
<div class="cv-menu" popover id="actions" role="menu" aria-label="Actions" style="position-area: block-end; margin: 4px">
  <div class="cv-menu-label" role="presentation">Note</div>
  <div class="cv-menu-item" role="menuitem" tabindex="-1">
    <span class="cv-menu-item-text">Duplicate</span>
    <span class="cv-menu-shortcut">Ctrl D</span>
  </div>
  <div class="cv-menu-separator" role="separator"></div>
  <div class="cv-menu-item cv-menu-item--danger" role="menuitem" tabindex="-1">
    <span class="cv-menu-item-text">Delete</span>
  </div>
</div>`,
		usage:
			"Canvas styles the panel and rows but doesn’t position them. Use the native popover attribute or your own positioning. The example places the panel with position-area, which needs Chrome 129, Firefox 147 or Safari 26. Position the panel with script in older browsers. Mark the active row with data-highlighted, or let focus do it. Use cv-menu-status for a line such as “No matches” in a list of options. Put cv-menu-area on content with a context menu and set data-pressing while a finger holds it.",
		access:
			"A menu role promises arrow-key movement, Enter to choose and Escape to close. Return focus to the button. Plain navigation links don’t need menu roles.",
	},
	{
		title: "Popover",
		classes: ["cv-popover", "cv-popover-title", "cv-popover-description"],
		description: "Show extra detail or a few controls beside a button.",
		code: `<button class="cv-button cv-button--secondary" type="button" popovertarget="storage">Storage</button>
<div class="cv-popover" popover id="storage" role="dialog" aria-labelledby="storage-title" style="position-area: block-end; margin: 4px">
  <h3 class="cv-popover-title" id="storage-title">Storage</h3>
  <p class="cv-popover-description">Files stay on this device until you sync.</p>
</div>`,
		usage:
			"The popover attribute opens and dismisses the panel without script. Canvas doesn’t position it, so use CSS anchor positioning or your own. The example places the panel with position-area, which needs Chrome 129, Firefox 147 or Safari 26. Position the panel with script in older browsers.",
		access:
			"Give the panel a name. Keep essential information on the page instead of only inside a popover.",
	},
	{
		title: "Tooltip",
		description: "Add a short hint to a control.",
		code: `<button class="cv-button cv-button--secondary" type="button" aria-describedby="archive-hint">Archive</button>
<span class="cv-tooltip" role="tooltip" id="archive-hint">Moves it out of the list</span>`,
		usage:
			"The class styles the bubble, shown here in place. Show and position it on hover and focus with your own script.",
		access:
			"Connect it with aria-describedby, open it on keyboard focus as well as hover, and close it on Escape. Don’t put controls inside.",
	},
	{
		title: "Dialog",
		classes: [
			"cv-dialog",
			"cv-dialog-title",
			"cv-dialog-description",
			"cv-dialog-body",
			"cv-dialog-actions",
			"cv-backdrop",
		],
		description: "Ask for input or confirmation above the page.",
		code: `<button class="cv-button" type="button" commandfor="rename" command="show-modal">Rename</button>
<dialog class="cv-dialog cv-dialog--sm" id="rename" aria-labelledby="rename-title" aria-describedby="rename-text">
  <h2 class="cv-dialog-title" id="rename-title">Rename note</h2>
  <p class="cv-dialog-description" id="rename-text">The link to this note stays the same.</p>
  <form method="dialog">
    <div class="cv-dialog-body">
      <input class="cv-input" aria-label="Name" value="Field notes" />
    </div>
    <div class="cv-dialog-actions">
      <button class="cv-button cv-button--ghost" value="cancel">Cancel</button>
      <button class="cv-button" value="save">Save</button>
    </div>
  </form>
</dialog>`,
		usage:
			"Open a native dialog with showModal or the command attributes. The command attributes need Chrome 135, Firefox 144 or Safari 26.2. Call showModal and close from a click handler in older browsers. Choose cv-dialog--sm or cv-dialog--lg to change the width. A modal dialog dims the page itself. Use a cv-backdrop element only when your overlay isn’t a modal dialog.",
		access:
			"A modal dialog traps focus and closes on Escape. Name it with its title, and put the safest action first.",
	},
	{
		title: "Drawer",
		classes: [
			"cv-drawer",
			"cv-drawer-handle",
			"cv-drawer-header",
			"cv-drawer-body",
			"cv-drawer-actions",
		],
		description: "Slide a dialog in from the side of the screen.",
		code: `<button class="cv-button cv-button--secondary" type="button" commandfor="filters" command="show-modal">Filters</button>
<dialog class="cv-drawer" data-side="end" id="filters" aria-labelledby="filters-title">
  <div class="cv-drawer-header">
    <h2 class="cv-dialog-title" id="filters-title">Filters</h2>
    <button class="cv-button cv-button--ghost cv-button--icon" type="button" commandfor="filters" command="close" aria-label="Close"><span class="cv-glyph cv-glyph--close" aria-hidden="true"></span></button>
  </div>
  <div class="cv-drawer-body">
    <label class="cv-choice"><input class="cv-checkbox" type="checkbox" checked /> Shared with me</label>
  </div>
  <div class="cv-drawer-actions">
    <button class="cv-button" type="button" commandfor="filters" command="close">Show 12 notes</button>
  </div>
</dialog>`,
		usage:
			"Set data-side to start, end, top or bottom. Change --drawer-size for a wider side drawer. The body scrolls, and the header and actions stay in place. Put a cv-drawer-handle first in a bottom sheet. The command attributes need Chrome 135, Firefox 144 or Safari 26.2. Call showModal and close from a click handler in older browsers.",
		access:
			"Name it with its title and keep a close button inside. Opening it with showModal holds focus and closes on Escape.",
	},
	{
		title: "Command palette",
		classes: [
			"cv-command-palette",
			"cv-command-palette-search",
			"cv-command-palette-page",
			"cv-command-palette-input",
			"cv-command-palette-list",
			"cv-command-palette-empty",
		],
		description: "Search for a command and run it from the keyboard.",
		code: `<button class="cv-button cv-button--secondary" type="button" commandfor="palette" command="show-modal">Search commands</button>
<dialog class="cv-dialog cv-command-palette" id="palette" aria-label="Command palette">
  <div class="cv-command-palette-search">
    <span class="cv-glyph cv-glyph--search" aria-hidden="true"></span>
    <input class="cv-command-palette-input" type="text" role="combobox" aria-label="Search commands" aria-expanded="true" aria-controls="palette-list" aria-activedescendant="palette-new" placeholder="Search commands" autocomplete="off" />
  </div>
  <div class="cv-command-palette-list" role="listbox" id="palette-list" aria-label="Commands">
    <div role="group" aria-labelledby="palette-notes">
      <div class="cv-menu-label" id="palette-notes">Notes</div>
      <div class="cv-menu-item" role="option" id="palette-new" aria-selected="true" data-highlighted>
        <span class="cv-menu-item-text">New note</span>
        <span class="cv-menu-shortcut" aria-hidden="true">Ctrl N</span>
      </div>
      <div class="cv-menu-item" role="option" aria-selected="false">
        <span class="cv-menu-item-text">Move note</span>
        <span class="cv-glyph cv-glyph--forward" aria-hidden="true"></span>
      </div>
    </div>
  </div>
</dialog>`,
		usage:
			"Add cv-command-palette to a cv-dialog and build the rows from menu items. Your script filters the rows and marks the active one with data-highlighted. Use cv-command-palette-page for the name of a nested page and cv-command-palette-empty when nothing matches. The command attributes need Chrome 135, Firefox 144 or Safari 26.2. Call showModal and close from a click handler in older browsers.",
		access:
			"Keep focus in the field and point aria-activedescendant at the active row. Announce how many rows match, and run the active row on Enter.",
	},
	{
		title: "Toast",
		classes: [
			"cv-toast",
			"cv-toasts",
			"cv-toast-content",
			"cv-toast-title",
			"cv-toast-description",
		],
		description: "Confirm what happened without interrupting.",
		code: `<button class="cv-button cv-button--secondary" type="button" popovertarget="saved">Show toast</button>
<div class="cv-toasts" popover="manual" id="saved" data-align="end" role="region" aria-label="Notifications">
  <div class="cv-toast" role="status">
    <span class="cv-glyph cv-glyph--success" aria-hidden="true"></span>
    <div class="cv-toast-content">
      <p class="cv-toast-title">Note saved</p>
      <p class="cv-toast-description">Synced to this device.</p>
    </div>
    <button class="cv-button cv-button--ghost cv-button--sm cv-button--icon" type="button" popovertarget="saved" popovertargetaction="hide" aria-label="Dismiss">
      <span class="cv-glyph cv-glyph--close" aria-hidden="true"></span>
    </button>
  </div>
</div>`,
		usage:
			'Place toasts in cv-toasts. Set data-side="top" to move the region and data-align to start, center or end. Timing, stacking and swiping need your own script, which drives the toast custom properties.',
		access:
			"Keep the live region in the page before adding text to it. Don’t hide important errors or the only copy of an action in a toast that disappears.",
	},
];
