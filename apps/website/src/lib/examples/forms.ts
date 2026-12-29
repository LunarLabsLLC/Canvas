import type { Entry } from "./entry";

export const forms: Entry[] = [
	{
		title: "Field",
		classes: [
			"cv-field",
			"cv-field-label",
			"cv-field-description",
			"cv-field-error",
		],
		description: "Stack a label, control, hint and error message.",
		code: `<div class="cv-field">
  <label class="cv-field-label" for="handle" data-required>Handle</label>
  <input class="cv-input" id="handle" required aria-invalid="true" aria-describedby="handle-hint handle-error" value="a b" />
  <span class="cv-field-description" id="handle-hint">Used in your profile address.</span>
  <span class="cv-field-error" id="handle-error">Remove the space.</span>
</div>`,
		usage:
			"Wrap one control in cv-field. Add data-required to the label to show a marker, or data-disabled to dim it.",
		access:
			"Connect the label with for, and the hint and error with aria-describedby. The required marker is visual only, so set required on the control.",
	},
	{
		title: "Checkbox",
		classes: ["cv-checkbox", "cv-choice"],
		description: "Turn independent options on or off.",
		code: `<label class="cv-choice">
  <input class="cv-checkbox" type="checkbox" checked />
  <span>Email me about replies</span>
</label>
<label class="cv-choice">
  <input class="cv-checkbox" type="checkbox" disabled />
  <span>Email me about mentions</span>
</label>`,
		usage:
			"Apply cv-checkbox to a native checkbox. Wrap it and its text in cv-choice. Set the indeterminate property from script to show a mixed state.",
		access:
			"Keep the text inside the label so it names the box and extends the click target. Group related boxes in a fieldset with a legend.",
	},
	{
		title: "Radio",
		classes: ["cv-radio", "cv-choices"],
		description: "Pick exactly one option from a short list.",
		code: `<fieldset class="cv-choices" style="border: 0; padding: 0">
  <legend>Visibility</legend>
  <label class="cv-choice">
    <input class="cv-radio" type="radio" name="visibility" checked />
    <span>Private</span>
  </label>
  <label class="cv-choice">
    <input class="cv-radio" type="radio" name="visibility" />
    <span>Public</span>
  </label>
</fieldset>`,
		usage:
			"Apply cv-radio to native radio buttons that share a name. cv-choices stacks them. Add cv-choices--horizontal to place them in a row.",
		access:
			"Name the group with a legend. Native radios move with the arrow keys and take one tab stop.",
	},
	{
		title: "Switch",
		description: "Change a setting that takes effect immediately.",
		code: `<label class="cv-choice">
  <input class="cv-switch" type="checkbox" role="switch" checked />
  <span>Show line numbers</span>
</label>`,
		usage:
			"Apply cv-switch to a checkbox with the switch role. Use a checkbox instead when the change waits for a submit button.",
		access:
			"Keep the label the same in both states. The switch role already announces on and off.",
	},
	{
		title: "Select",
		description: "Style the button that opens a list of choices.",
		code: `<span id="assignee-label">Assignee</span>
<button class="cv-input cv-select" type="button" popovertarget="assignee" aria-haspopup="listbox" aria-labelledby="assignee-label assignee-value" style="width: 14rem">
  <span id="assignee-value">Ada Byron</span>
</button>
<div class="cv-menu" popover id="assignee" role="listbox" aria-labelledby="assignee-label" style="position-area: block-end; margin: 4px">
  <div class="cv-menu-item" role="option" tabindex="-1" aria-selected="true">Ada Byron</div>
  <div class="cv-menu-item" role="option" tabindex="-1" aria-selected="false">Grace Hopper</div>
</div>`,
		usage:
			"Combine cv-input and cv-select on a button, with the value as its first child. Canvas draws the chevron and styles the list, while your script sets the value. Add data-placeholder to the button when nothing is chosen. The example places the panel with position-area, which needs Chrome 129, Firefox 147 or Safari 26. Position the panel with script in older browsers.",
		access:
			"A custom listbox needs arrow keys, Enter and focus return, as the preview does. If you don’t need a custom list, put cv-input on a native select.",
	},
	{
		title: "Slider",
		classes: [
			"cv-slider",
			"cv-slider-value",
			"cv-slider-control",
			"cv-slider-track",
			"cv-slider-fill",
			"cv-slider-thumb",
		],
		description: "Choose a number by moving a thumb along a track.",
		code: `<div class="cv-slider">
  <span class="cv-slider-value">40</span>
  <div class="cv-slider-control">
    <div class="cv-slider-track">
      <div class="cv-slider-fill" style="width: 40%"></div>
      <div class="cv-slider-thumb" style="inset-inline-start: 40%">
        <input type="range" aria-label="Volume" value="40" />
      </div>
    </div>
  </div>
</div>`,
		usage:
			"Canvas styles the parts. Your script sets the fill width and thumb position from the range input, and handles dragging along the control. Add data-disabled to the slider or data-dragging to the thumb to show those states. For cv-slider--vertical, set block-size on the fill and inset-block-end on the thumb instead.",
		access:
			"Keep a native range input inside the thumb so the keyboard works and the focus ring shows. Give it a label.",
	},
	{
		title: "OTP",
		classes: ["cv-otp", "cv-otp-slots", "cv-otp-slot"],
		description: "Show a one-time code as separate character boxes.",
		code: `<div class="cv-otp">
  <input aria-label="Verification code" inputmode="numeric" autocomplete="one-time-code" maxlength="4" />
  <div class="cv-otp-slots" aria-hidden="true">
    <div class="cv-otp-slot"></div>
    <div class="cv-otp-slot"></div>
    <div class="cv-otp-slot"></div>
    <div class="cv-otp-slot"></div>
  </div>
</div>`,
		usage:
			"Lay one real input over the slots. Your script copies each character into a slot and marks the current one with data-active. Add data-fake-caret to an empty active slot, or data-disabled to cv-otp.",
		access:
			"Use a single input so paste and autofill work. Hide the slots from screen readers and set aria-invalid on the input when the code is wrong.",
	},
	{
		title: "Color",
		classes: [
			"cv-color",
			"cv-color-area",
			"cv-color-thumb",
			"cv-color-channels",
			"cv-color-hue",
			"cv-color-alpha",
			"cv-color-code",
			"cv-color-swatch",
		],
		description: "Lay out the parts of a colour picker.",
		code: `<div class="cv-color" role="group" aria-label="Accent" style="--color-hue: #00ffe9; --color: #0f766e">
  <div class="cv-color-area">
    <div class="cv-color-thumb" style="inset-inline-start: 87%; inset-block-end: 46%">
      <input type="range" aria-label="Saturation" value="87" />
      <input type="range" aria-label="Brightness" aria-orientation="vertical" tabindex="-1" value="46" />
    </div>
  </div>
  <div class="cv-color-channels">
    <div>
      <div class="cv-slider cv-color-hue">
        <div class="cv-slider-control">
          <div class="cv-slider-track">
            <div class="cv-slider-thumb" style="inset-inline-start: 48%">
              <input type="range" aria-label="Hue" max="360" value="175" />
            </div>
          </div>
        </div>
      </div>
      <div class="cv-slider cv-color-alpha">
        <div class="cv-slider-control">
          <div class="cv-slider-track">
            <div class="cv-slider-thumb" style="inset-inline-start: 100%">
              <input type="range" aria-label="Opacity" value="100" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  <div class="cv-color-code">
    <input class="cv-input" type="text" aria-label="Colour code" value="#0f766e" />
  </div>
  <div class="cv-choices cv-choices--horizontal" role="radiogroup" aria-label="Swatches">
    <input class="cv-radio cv-color-swatch" type="radio" name="accent" aria-label="Lagoon" style="--color: #0f766e" checked />
    <input class="cv-radio cv-color-swatch" type="radio" name="accent" aria-label="Amber" style="--color: #b45309" />
  </div>
</div>`,
		usage:
			"Set --color to the opaque colour and --color-hue to its full hue on the wrapper. Your script moves the thumbs and updates both.",
		access:
			"The area holds two sliders. Keep one of them in the tab order and let the arrow keys move between them.",
	},
	{
		title: "Shell",
		description: "Draw one input border around several controls.",
		code: `<div class="cv-input cv-shell" role="group" aria-label="Port range">
  <input type="text" inputmode="numeric" aria-label="First port" value="8000" />
  <span aria-hidden="true">–</span>
  <input type="text" inputmode="numeric" aria-label="Last port" value="8080" />
</div>`,
		usage:
			"Add cv-shell beside cv-input on a wrapper and leave the inputs inside without a class. A cv-button placed last sits at the end of the first row.",
		access:
			"The wrapper draws the focus, invalid and disabled states of the inputs inside. Give the group and each input a name.",
	},
	{
		title: "Tags",
		classes: ["cv-tags", "cv-tag", "cv-tag-text"],
		description: "Show several short values inside one input.",
		code: `<div class="cv-input cv-shell">
  <ul class="cv-tags">
    <li class="cv-tag">
      <span class="cv-tag-text" dir="auto">production</span>
      <button type="button" tabindex="-1" aria-label="Remove production">
        <span class="cv-glyph cv-glyph--close" aria-hidden="true"></span>
      </button>
    </li>
  </ul>
  <input type="text" aria-label="Labels" />
</div>`,
		usage:
			"Put cv-input and cv-shell on a wrapper so the tags and a plain input share one border. Your script adds and removes the tags.",
		access:
			"Name each remove button after its tag. When the buttons leave the tab order, let Backspace and the arrow keys reach them from the input.",
	},
	{
		title: "Affix",
		description: "Place a glyph or a button inside a text field.",
		code: `<div class="cv-affix">
  <span class="cv-glyph cv-glyph--search" aria-hidden="true"></span>
  <input class="cv-input" type="search" aria-label="Search notes" placeholder="Search notes…" />
</div>
<div class="cv-affix">
  <input class="cv-input" type="password" aria-label="Password" value="lagoon-tide" />
  <button class="cv-button cv-button--ghost cv-button--icon" type="button" aria-label="Show password" aria-pressed="false">
    <span class="cv-glyph cv-glyph--show" aria-hidden="true"></span>
  </button>
</div>`,
		usage:
			"Put a leading cv-glyph before the cv-input, or a cv-button icon after it. A pressed button swaps the show glyph for hide. Your script changes the input type.",
		access:
			"Label the input itself. Give the button a fixed name and report its state with aria-pressed.",
	},
	{
		title: "Upload",
		classes: [
			"cv-upload",
			"cv-upload-zone",
			"cv-upload-files",
			"cv-upload-file",
			"cv-upload-preview",
			"cv-upload-name",
			"cv-upload-meta",
		],
		description: "Take files from a dialog or a drop and list them.",
		code: `<div class="cv-upload">
  <label class="cv-upload-zone">
    <input type="file" multiple />
    <span class="cv-glyph cv-glyph--upload" aria-hidden="true"></span>
    <span>Choose files or drop them here</span>
  </label>
  <ul class="cv-upload-files">
    <li class="cv-upload-file">
      <span class="cv-upload-preview">
        <span class="cv-glyph cv-glyph--file" aria-hidden="true"></span>
      </span>
      <span class="cv-upload-name" dir="auto">report.pdf</span>
      <span class="cv-upload-meta">2.4 MB · 60%</span>
      <div class="cv-progress" role="progressbar" aria-label="report.pdf" aria-valuenow="60" style="--progress: 60">
        <span class="cv-progress-fill"></span>
      </div>
      <button class="cv-button cv-button--ghost cv-button--sm cv-button--icon" type="button" aria-label="Remove report.pdf">
        <span class="cv-glyph cv-glyph--close" aria-hidden="true"></span>
      </button>
    </li>
  </ul>
</div>`,
		usage:
			"The label opens the file dialog without script. Handle drops yourself and set data-dragging on the zone while a file is over it. Add data-invalid to cv-upload-meta for an error.",
		access:
			"The native input is transparent but stays in the tab order, and the zone shows its focus. Name each remove button after its file.",
	},
];
