import type { Entry } from "./entry";

export const navigation: Entry[] = [
	{
		title: "Tabs",
		classes: [
			"cv-tabs",
			"cv-tabs-list",
			"cv-tabs-tab",
			"cv-tabs-indicator",
			"cv-tabs-panel",
		],
		description: "Switch between related views in one place.",
		code: `<div class="cv-tabs">
  <div class="cv-tabs-list" role="tablist" aria-label="Project">
    <button class="cv-tabs-tab" type="button" role="tab" id="tab-notes" aria-controls="panel-notes" aria-selected="true">Notes</button>
    <button class="cv-tabs-tab" type="button" role="tab" id="tab-files" aria-controls="panel-files" aria-selected="false" tabindex="-1">Files</button>
    <span class="cv-tabs-indicator" data-visible aria-hidden="true"></span>
  </div>
  <div class="cv-tabs-panel" role="tabpanel" id="panel-notes" aria-labelledby="tab-notes">Twelve notes.</div>
  <div class="cv-tabs-panel" role="tabpanel" id="panel-files" aria-labelledby="tab-files" hidden>Three files.</div>
</div>`,
		usage:
			'Your script moves aria-selected, shows the matching panel and sets the active tab offset and size for the indicator. Set data-orientation="vertical" on cv-tabs for a side list.',
		access:
			"Keep one tab in the tab order. Move between tabs with the arrow keys and connect each tab to its panel.",
	},
	{
		title: "Breadcrumbs",
		description: "Show where a page sits and link back up.",
		code: `<nav aria-label="Breadcrumb">
  <ol class="cv-breadcrumbs">
    <li><a href="/">Canvas</a></li>
    <li><a href="/docs/">Docs</a></li>
    <li><span aria-current="page">Breadcrumbs</span></li>
  </ol>
</nav>`,
		usage:
			"Apply cv-breadcrumbs to an ordered list. Canvas draws the separators and mirrors them in right-to-left text.",
		access: "Label the navigation and mark the last item with aria-current.",
	},
	{
		title: "Navigation menu",
		classes: [
			"cv-navigation",
			"cv-navigation-link",
			"cv-navigation-panel",
			"cv-navigation-description",
		],
		description: "Site navigation with links and panels of links.",
		code: `<nav aria-label="Main">
  <ul class="cv-navigation">
    <li>
      <button class="cv-navigation-link" type="button" popovertarget="platform">Platform <span class="cv-glyph cv-glyph--down" aria-hidden="true"></span></button>
      <div class="cv-popover cv-navigation-panel" popover id="platform" style="position-area: block-end span-inline-end; margin: 4px">
        <ul>
          <li><a class="cv-navigation-link" href="/deployments">Deployments <span class="cv-navigation-description">Build and ship from every push.</span></a></li>
          <li><a class="cv-navigation-link" href="/logs">Logs <span class="cv-navigation-description">Search the last 30 days.</span></a></li>
        </ul>
      </div>
    </li>
    <li><a class="cv-navigation-link" href="/pricing" aria-current="page">Pricing</a></li>
  </ul>
</nav>`,
		usage:
			"Put cv-popover and cv-navigation-panel together on a panel after its button. The popover attribute opens and dismisses it without script. Two lists in a panel sit side by side when there is room. The example places the panel with position-area, which needs Chrome 129, Firefox 147 or Safari 26. Position the panel with script in older browsers.",
		access:
			'Use lists, links and buttons, not menu roles. Set aria-current="page" on the current link, and don’t open panels on hover alone.',
	},
	{
		title: "Sidebar",
		classes: [
			"cv-sidebar",
			"cv-sidebar-header",
			"cv-sidebar-body",
			"cv-sidebar-footer",
			"cv-sidebar-group",
			"cv-sidebar-group-label",
			"cv-sidebar-list",
			"cv-sidebar-item",
			"cv-sidebar-icon",
			"cv-sidebar-label",
			"cv-sidebar-flyout",
		],
		description: "Navigate an app from a column of grouped links.",
		code: `<nav class="cv-sidebar" aria-label="Notebook">
  <div class="cv-sidebar-header">
    <span class="cv-sidebar-label">Field notes</span>
  </div>
  <div class="cv-sidebar-body">
    <div class="cv-sidebar-group">
      <div class="cv-sidebar-group-label" id="library">Library</div>
      <ul class="cv-sidebar-list" aria-labelledby="library">
        <li>
          <a class="cv-sidebar-item" href="#sidebar" aria-current="page">
            <span class="cv-sidebar-icon" aria-hidden="true"><span class="cv-glyph cv-glyph--search"></span></span>
            <span class="cv-sidebar-label">Search</span>
          </a>
        </li>
        <li>
          <a class="cv-sidebar-item" href="#sidebar">
            <span class="cv-sidebar-icon" aria-hidden="true"><span class="cv-glyph cv-glyph--info"></span></span>
            <span class="cv-sidebar-label">Help</span>
          </a>
        </li>
      </ul>
    </div>
  </div>
</nav>`,
		usage:
			"Add data-collapsed to cv-sidebar to show the icons only. Set --sidebar-size to change the width. Add data-wide to hide it below 768 pixels, and show it inside a cv-drawer there instead. Put cv-sidebar-footer last for an account row, and cv-sidebar-flyout on a cv-popover that holds nested items while collapsed.",
		access:
			'Name the nav and each list, and set aria-current="page" on the current link. Collapsed labels stay readable for assistive technology, so show them in a tooltip too.',
	},
	{
		title: "Pagination",
		classes: ["cv-pagination", "cv-pagination-gap"],
		description: "Move through a long set of results.",
		code: `<nav aria-label="Pagination">
  <ul class="cv-pagination">
    <li><a class="cv-button cv-button--ghost" href="#preview" aria-label="Page 1" aria-current="page">1</a></li>
    <li><a class="cv-button cv-button--ghost" href="#preview" aria-label="Page 2">2</a></li>
    <li class="cv-pagination-gap">…</li>
    <li><a class="cv-button cv-button--ghost" href="#preview" aria-label="Page 9">9</a></li>
  </ul>
</nav>`,
		usage:
			"Build the list from ghost buttons. The current page is tinted, and cv-pagination-gap stands for skipped pages.",
		access:
			"Label the navigation, mark the current page with aria-current and give numbered links a fuller name.",
	},
	{
		title: "Stepper",
		classes: [
			"cv-stepper",
			"cv-stepper-description",
			"cv-stepper-label",
			"cv-stepper-marker",
			"cv-stepper-step",
		],
		description: "Show progress through ordered steps.",
		code: `<nav aria-label="Checkout">
  <ol class="cv-stepper">
    <li data-state="complete">
      <a class="cv-stepper-step" href="#preview">
        <span class="cv-stepper-marker" aria-hidden="true"><span class="cv-glyph cv-glyph--check"></span></span>
        <span class="cv-stepper-label">Account</span>
      </a>
      <div class="cv-stepper-description">Completed</div>
    </li>
    <li>
      <span class="cv-stepper-step" aria-current="step">
        <span class="cv-stepper-marker" aria-hidden="true">2</span>
        <span class="cv-stepper-label">Plan</span>
      </span>
      <div class="cv-stepper-description">Monthly or yearly</div>
    </li>
    <li>
      <span class="cv-stepper-step">
        <span class="cv-stepper-marker" aria-hidden="true">3</span>
        <span class="cv-stepper-label">Payment</span>
      </span>
    </li>
  </ol>
</nav>`,
		usage:
			'Set data-state on the list item to complete or error. Add data-orientation="vertical" to the list to stack the steps. In containers narrower than 40rem only the current label and description show.',
		access:
			'Name the nav, set aria-current="step" on the current step, and say in text that a step is completed or has an error. A hidden description is not read, so put that text in the step when it must always be available.',
	},
];
