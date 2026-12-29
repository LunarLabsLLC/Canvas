import type { Entry } from "./entry";

const days = Array.from({ length: 28 }, (_, index) => index + 1);
const cell = (day: number) => {
	const state = day === 11 ? ' aria-selected="true"' : "";
	const today = day === 4 ? ' aria-current="date"' : "";
	return `<td class="cv-calendar-day"${state}${today}><span>${day}</span></td>`;
};
const rows = [0, 7, 14, 21]
	.map((from) => {
		const cells = days.slice(from, from + 7).map(cell);
		return `      <tr>\n        ${cells.join("\n        ")}\n      </tr>`;
	})
	.join("\n");

export const dates: Entry[] = [
	{
		title: "Calendar",
		classes: [
			"cv-calendar",
			"cv-calendar-header",
			"cv-calendar-title",
			"cv-calendar-grid",
			"cv-calendar-day",
		],
		description: "Show the days of one month.",
		code: `<div class="cv-calendar">
  <div class="cv-calendar-header">
    <div class="cv-calendar-title" id="month">February 2027</div>
    <button class="cv-button cv-button--ghost cv-button--sm cv-button--icon" type="button" aria-label="Previous month">
      <span class="cv-glyph cv-glyph--back" aria-hidden="true"></span>
    </button>
    <button class="cv-button cv-button--ghost cv-button--sm cv-button--icon" type="button" aria-label="Next month">
      <span class="cv-glyph cv-glyph--forward" aria-hidden="true"></span>
    </button>
  </div>
  <table class="cv-calendar-grid" role="grid" aria-labelledby="month">
    <thead>
      <tr>
        <th scope="col" abbr="Monday">Mon</th>
        <th scope="col" abbr="Tuesday">Tue</th>
        <th scope="col" abbr="Wednesday">Wed</th>
        <th scope="col" abbr="Thursday">Thu</th>
        <th scope="col" abbr="Friday">Fri</th>
        <th scope="col" abbr="Saturday">Sat</th>
        <th scope="col" abbr="Sunday">Sun</th>
      </tr>
    </thead>
    <tbody>
${rows}
    </tbody>
  </table>
</div>`,
		usage:
			"Set aria-selected on chosen days and aria-current on today. For a range, add data-range with start, between or end. Your script draws the month and handles clicks.",
		access:
			"The grid role promises arrow keys, Page Up and Page Down, with one day in the tab order. Without that script, drop the role and put a button in each cell.",
	},
];
