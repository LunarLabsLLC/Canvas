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
];
