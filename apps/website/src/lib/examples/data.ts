import type { Entry } from "./entry";

export const data: Entry[] = [
	{
		title: "Table",
		classes: [
			"cv-table",
			"cv-table-frame",
			"cv-table-scroll",
			"cv-table-sort",
			"cv-table-empty",
		],
		description: "Compare records in rows and columns.",
		code: `<div class="cv-table-frame cv-scroll-edges">
  <div class="cv-table-scroll" role="region" aria-labelledby="regions" tabindex="0">
    <table class="cv-table">
      <caption id="regions">Regions</caption>
      <thead>
        <tr>
          <th scope="col" aria-sort="ascending"><button class="cv-table-sort" type="button">Region</button></th>
          <th scope="col">Status</th>
          <th scope="col" data-align="end">Latency</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Ashburn</th>
          <td>Serving</td>
          <td data-align="end">18 ms</td>
        </tr>
        <tr>
          <th scope="row">Frankfurt</th>
          <td>Draining</td>
          <td data-align="end">31 ms</td>
        </tr>
      </tbody>
    </table>
  </div>
</div>`,
		usage:
			"cv-table works on its own. cv-scroll-edges on the frame marks hidden columns, and a max-block-size on the frame keeps the header in view. Row height follows data-density. Put cv-table-empty on a cell that spans every column when there are no rows.",
		access:
			"Name the table with a caption, scope its headers and set aria-sort on the sorted column only. A scrolling region needs a name and a tab stop.",
	},
	{
		title: "Data grid",
		classes: [
			"cv-data-grid",
			"cv-data-grid-scroll",
			"cv-data-grid-head",
			"cv-data-grid-body",
			"cv-data-grid-row",
			"cv-data-grid-cell",
			"cv-data-grid-resizer",
			"cv-data-grid-input",
			"cv-data-grid-status",
		],
		description: "Move through dense records cell by cell.",
		code: `<div class="cv-table-frame cv-scroll-edges cv-data-grid" data-density="compact" style="--grid-columns: 1fr 1fr 6rem; --grid-width: 20rem">
  <div class="cv-data-grid-scroll" role="grid" aria-label="Nodes" aria-rowcount="3">
    <div class="cv-data-grid-head" role="rowgroup">
      <div class="cv-data-grid-row" role="row" aria-rowindex="1">
        <div class="cv-data-grid-cell" role="columnheader" tabindex="0">Node</div>
        <div class="cv-data-grid-cell" role="columnheader" tabindex="-1">Zone</div>
        <div class="cv-data-grid-cell" role="columnheader" tabindex="-1" data-align="end">Load</div>
      </div>
    </div>
    <div class="cv-data-grid-body" role="rowgroup" style="block-size: 56px">
      <div class="cv-data-grid-row" role="row" aria-rowindex="2">
        <div class="cv-data-grid-cell" role="rowheader" tabindex="-1">fra-2</div>
        <div class="cv-data-grid-cell" role="gridcell" tabindex="-1">Frankfurt</div>
        <div class="cv-data-grid-cell" role="gridcell" tabindex="-1" data-align="end">71%</div>
      </div>
      <div class="cv-data-grid-row" role="row" aria-rowindex="3" style="inset-block-start: 28px">
        <div class="cv-data-grid-cell" role="rowheader" tabindex="-1">iad-1</div>
        <div class="cv-data-grid-cell" role="gridcell" tabindex="-1">Ashburn</div>
        <div class="cv-data-grid-cell" role="gridcell" tabindex="-1" data-align="end">12%</div>
      </div>
    </div>
  </div>
</div>`,
		usage:
			"Set --grid-columns to the column tracks and --grid-width to their total. Rows sit at their own block offset, so a script can keep only the visible ones in the page. Add cv-data-grid-resizer to a header, cv-data-grid-input to a cell being edited or filtered, and cv-data-grid-status below an empty body.",
		access:
			"A grid role promises arrow keys between cells and a single tab stop. Use a table when people only read the data.",
	},
	{
		title: "Timeline",
		classes: [
			"cv-timeline",
			"cv-timeline-day",
			"cv-timeline-heading",
			"cv-timeline-item",
			"cv-timeline-marker",
			"cv-timeline-title",
			"cv-timeline-time",
			"cv-timeline-description",
		],
		description: "List what happened and when.",
		code: `<ol class="cv-timeline" role="list" aria-label="Deployments">
  <li class="cv-timeline-day">
    <h3 class="cv-heading cv-timeline-heading" id="today">Tuesday 29 December</h3>
    <ol role="list" aria-labelledby="today">
      <li class="cv-timeline-item">
        <span class="cv-timeline-marker cv-timeline-marker--success" role="img" aria-label="Success"><span class="cv-glyph cv-glyph--success"></span></span>
        <div class="cv-timeline-title">edge-router went live</div>
        <time class="cv-timeline-time" datetime="2026-12-29T09:42Z">09:42</time>
        <div class="cv-timeline-description">Took 48 seconds to roll out.</div>
      </li>
      <li class="cv-timeline-item">
        <span class="cv-timeline-marker" aria-hidden="true"></span>
        <div class="cv-timeline-title">Request timeout changed</div>
        <time class="cv-timeline-time" datetime="2026-12-29T09:12Z">09:12</time>
      </li>
    </ol>
  </li>
</ol>`,
		usage:
			"Leave a marker empty for a plain dot, or add --info, --success, --warning or --error with the matching glyph. Without days, put the items straight in cv-timeline.",
		access:
			"Name every status marker, and keep the title before the time so each entry reads as a sentence.",
	},
	{
		title: "Tree",
		classes: [
			"cv-tree",
			"cv-tree-item",
			"cv-tree-toggle",
			"cv-tree-icon",
			"cv-tree-label",
			"cv-tree-detail",
			"cv-tree-error",
		],
		description: "Show nested items such as files or folders.",
		code: `<ul class="cv-tree" role="tree" aria-label="Files">
  <li class="cv-tree-item" role="treeitem" aria-level="1" aria-expanded="true" aria-selected="false" tabindex="0" style="--level: 1">
    <span class="cv-tree-toggle" aria-hidden="true"><span class="cv-glyph cv-glyph--forward"></span></span>
    <span class="cv-tree-label">src</span>
    <span class="cv-tree-detail">2 files</span>
  </li>
  <li class="cv-tree-item" role="treeitem" aria-level="2" aria-selected="true" tabindex="-1" style="--level: 2">
    <span class="cv-tree-toggle" aria-hidden="true"></span>
    <span class="cv-tree-label">index.ts</span>
  </li>
  <li class="cv-tree-item" role="treeitem" aria-level="2" aria-selected="false" tabindex="-1" style="--level: 2">
    <span class="cv-tree-toggle" aria-hidden="true"></span>
    <span class="cv-tree-label">server.ts</span>
  </li>
</ul>`,
		usage:
			"The list is flat. Set --level on each row for its indent and guides, and aria-level to the same number. Put an icon in cv-tree-icon and a failed load in cv-tree-error.",
		access:
			"Keep one row in the tab order and move with the arrow keys. Right opens a branch and Left closes it.",
	},
];
