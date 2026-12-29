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
		code: `<div class="cv-table-frame">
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
			"cv-table works on its own. The frame adds an edge shadow while data-overflow-start or data-overflow-end is set, and a max-block-size on it keeps the header in view. Row height follows data-density. Put cv-table-empty on a cell that spans every column when there are no rows.",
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
		code: `<div class="cv-table-frame cv-data-grid" data-density="compact" style="--grid-columns: 1fr 1fr 6rem; --grid-width: 20rem">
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
];
