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
			"Put cv-popover and cv-navigation-panel together on a panel after its button. The popover attribute opens and dismisses it without script. Two lists in a panel sit side by side when there is room.",
		access:
			'Use lists, links and buttons, not menu roles. Set aria-current="page" on the current link, and don’t open panels on hover alone.',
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
];
