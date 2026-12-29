import type { Entry } from "./entry";

const gaps = [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32];

export const layout: Entry[] = [
	{
		title: "Layout",
		classes: [
			"cv-stack",
			"cv-inline",
			"cv-grid",
			"cv-container",
			...gaps.map((step) => `cv-gap-${step}`),
			...["start", "center", "end", "stretch", "baseline"].map(
				(value) => `cv-align-${value}`,
			),
			...["start", "center", "end", "between"].map(
				(value) => `cv-justify-${value}`,
			),
		],
		description: "Arrange content in stacks, rows, grids and containers.",
		code: `<div class="cv-stack cv-gap-3">
  <div class="cv-inline cv-justify-between">
    <strong>Projects</strong>
    <button class="cv-button cv-button--sm" type="button">New</button>
  </div>
  <div class="cv-grid cv-grid--2 cv-gap-2" style="--grid-item: 8rem">
    <article class="cv-card">Atlas</article>
    <article class="cv-card">Harbour</article>
  </div>
</div>`,
		usage:
			"cv-stack is a column, cv-inline a wrapping row and cv-grid a responsive grid of up to six columns, set with cv-grid--1 to cv-grid--6. cv-container centres a page column and takes cv-container--sm, cv-container--md or cv-container--xl. Gap, align and justify classes adjust a layout. cv-inline--nowrap keeps a row on one line.",
		access:
			"Write the markup in reading order. These classes change placement, not meaning, so keep lists and landmarks as their own elements.",
	},
];
