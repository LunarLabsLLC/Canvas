import type { Entry } from "./entry";

export const charts: Entry[] = [
	{
		title: "Chart",
		classes: [
			"cv-chart",
			"cv-chart-header",
			"cv-chart-title",
			"cv-chart-legend",
			"cv-chart-key",
			"cv-chart-body",
			"cv-chart-ticks",
			"cv-chart-plot",
			"cv-chart-marks",
			"cv-chart-grid",
			"cv-chart-line",
			"cv-chart-area",
			"cv-chart-limit",
			"cv-chart-cursor",
			"cv-chart-dot",
			"cv-chart-ends",
			"cv-chart-axis",
			"cv-chart-tip",
			"cv-chart-tip-body",
			"cv-chart-tip-title",
			"cv-chart-tip-row",
			"cv-chart-empty",
		],
		description: "Draw a line over time with labels, a limit and a legend.",
		code: `<figure class="cv-chart" aria-labelledby="response-time">
  <figcaption class="cv-chart-header">
    <span class="cv-chart-title" id="response-time">Response time</span>
    <ul class="cv-chart-legend" role="list">
      <li><span class="cv-chart-key" data-mark="limit"></span>Target 80 ms</li>
    </ul>
  </figcaption>
  <div class="cv-chart-body">
    <div class="cv-chart-ticks" aria-hidden="true">
      <bdi style="--y: 0">0 ms</bdi>
      <bdi style="--y: 50">50 ms</bdi>
      <bdi style="--y: 100">100 ms</bdi>
    </div>
    <div class="cv-chart-plot" data-kind="line" role="img" aria-label="Lowest 52 ms at 11:00, highest 88 ms at 12:00, latest 64 ms at 14:00.">
      <svg class="cv-chart-marks" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path class="cv-chart-grid" d="M0 0H100M0 50H100M0 100H100" />
        <path class="cv-chart-line" d="M0 36L20 42L40 48L60 12L80 28L100 36" />
      </svg>
      <span class="cv-chart-limit" style="--y: 80"></span>
      <span class="cv-chart-dot" style="--at: 100%; --y: 64"></span>
    </div>
    <div class="cv-chart-ends" aria-hidden="true"><bdi style="--y: 64">64 ms</bdi></div>
    <div class="cv-chart-axis" aria-hidden="true">
      <span data-edge="start">09:00</span>
      <span data-edge="end">14:00</span>
    </div>
  </div>
</figure>`,
		usage:
			"Draw paths in a 0 to 100 square, where 0 is the top. --y counts up from the bottom and --at from the start, both in the same scale. --chart-height sets the plot height. Put data-tone 1, 2 or 3 on a line, area, dot or key to pick its series colour. cv-chart-area fills below a line, cv-chart-cursor marks one position and cv-chart-tip lists its values. cv-chart-empty replaces the plot when there is nothing to draw.",
		access:
			"Name the figure with its title and describe the plot in words, including the lowest, highest and latest value. Offer the numbers in a table too. Moving between points and showing the table need script or the Trend Chart component.",
	},
	{
		title: "Bar chart",
		classes: ["cv-chart-bar", "cv-chart-band", "cv-chart-bands"],
		description: "Compare amounts side by side.",
		code: `<figure class="cv-chart" aria-labelledby="deployments">
  <figcaption class="cv-chart-header">
    <span class="cv-chart-title" id="deployments">Deployments</span>
  </figcaption>
  <div class="cv-chart-body">
    <div class="cv-chart-ticks" aria-hidden="true">
      <bdi style="--y: 0">0</bdi>
      <bdi style="--y: 50">10</bdi>
      <bdi style="--y: 100">20</bdi>
    </div>
    <div class="cv-chart-plot" data-kind="bar" role="img" aria-label="Monday 14, Tuesday 19, Wednesday 8.">
      <svg class="cv-chart-marks" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path class="cv-chart-grid" d="M0 0H100M0 50H100" />
        <path class="cv-chart-grid" data-zero d="M0 100H100" />
      </svg>
      <div class="cv-chart-bands">
        <div class="cv-chart-band"><span class="cv-chart-bar" data-tone="1" style="--base: 0%; --size: 70%"></span></div>
        <div class="cv-chart-band"><span class="cv-chart-bar" data-tone="1" style="--base: 0%; --size: 95%"></span></div>
        <div class="cv-chart-band"><span class="cv-chart-bar" data-tone="1" style="--base: 0%; --size: 40%"></span></div>
      </div>
    </div>
    <div class="cv-chart-axis" aria-hidden="true">
      <span style="--at: 16.7%">Mon</span>
      <span style="--at: 50%">Tue</span>
      <span style="--at: 83.3%">Wed</span>
    </div>
  </div>
</figure>`,
		usage:
			"Give each category a cv-chart-band and each value a cv-chart-bar. --base is where the bar starts and --size how long it is, as parts of the plot height. Add data-below to a bar under zero so its rounded end points down. Bars always start at zero.",
		access:
			"Say every value in the plot label, or summarise them and add a table. Name each series in a legend when there are several.",
	},
	{
		title: "Sparkline",
		classes: ["cv-sparkline"],
		description: "Show the shape of recent values beside a number.",
		code: `<span class="cv-sparkline" role="img" aria-label="Requests per second: lowest 12, highest 46, latest 46.">
  <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <path class="cv-chart-line" d="M0 100L20 94L40 74L60 56L80 24L100 0" />
  </svg>
  <span class="cv-chart-dot" style="--y: 100"></span>
</span>`,
		usage:
			"Draw the path in a 0 to 100 square, where 0 is the top. --y on the dot counts up from the bottom. Set inline-size to change the width. Leave the dot out when the latest value is missing.",
		access:
			"Name it with what it measures and its lowest, highest and latest value. Write the latest value beside it as text.",
	},
	{
		title: "Status strip",
		classes: [
			"cv-status-strip",
			"cv-status-strip-cells",
			"cv-status-strip-cell",
		],
		description: "Show the state of a service period by period.",
		code: `<figure class="cv-chart cv-status-strip" aria-labelledby="uploads">
  <figcaption class="cv-chart-header">
    <span class="cv-chart-title" id="uploads">Uploads, last 7 days</span>
    <ul class="cv-chart-legend" role="list">
      <li><span class="cv-chart-key" data-mark="status" data-tone="success"></span>Operational</li>
      <li><span class="cv-chart-key" data-mark="status" data-tone="warning"></span>Degraded</li>
      <li><span class="cv-chart-key" data-mark="status" data-tone="error"></span>Outage</li>
      <li><span class="cv-chart-key" data-mark="status" data-tone="unknown"></span>No data</li>
    </ul>
  </figcaption>
  <div class="cv-status-strip-cells" role="img" aria-label="Degraded on Dec 26, down on Dec 27, no data on Dec 23, operational on the other days.">
    <span class="cv-status-strip-cell" data-tone="unknown"></span>
    <span class="cv-status-strip-cell" data-tone="success"></span>
    <span class="cv-status-strip-cell" data-tone="success"></span>
    <span class="cv-status-strip-cell" data-tone="warning"></span>
    <span class="cv-status-strip-cell" data-tone="error"></span>
    <span class="cv-status-strip-cell" data-tone="success"></span>
    <span class="cv-status-strip-cell" data-tone="success"></span>
  </div>
  <div class="cv-chart-axis" aria-hidden="true">
    <span data-edge="start">Dec 23</span>
    <span data-edge="end">Dec 29</span>
  </div>
</figure>`,
		usage:
			"Set data-tone to success, warning, error or unknown on each cell and its key. Each state has its own shape as well as its own colour. Cells share the width evenly.",
		access:
			"Keep the legend, and describe the periods that were not operational in the label. Moving between cells needs script or the Status Strip component.",
	},
];
