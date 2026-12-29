import type { IconName, IconVariant } from "@lunarlabs/canvas-icons";
import manifest from "@lunarlabs/canvas-icons/manifest.json";
import origins from "../../../../../origins.json";
import { element } from "../element";
import { download, png, react, svg } from "./drawing";
import { drawing } from "./styles";

const panel = element("#inspector");
const switcher = element("#explorer .styles");
const sheet = element<HTMLDialogElement>("#mobile-inspector");
const mobile = matchMedia("(max-width: 800px)");
const heading = element("#icon-title");
const add = element("#select-icon");
const close = element("#close-detail");
const details = element("#details");
const size = element<HTMLInputElement>("#icon-size");
const stroke = element<HTMLInputElement>("#icon-stroke");
const colour = element<HTMLInputElement>("#icon-colour");
const grid = element("#icon-grid");
const feedback = element(".feedback");
const scale = element<HTMLSelectElement>("#png-scale");
const error = element("#icon-error");
const savePng = element<HTMLButtonElement>("#save-png");

let sample: IconName = "layers";
let active: HTMLButtonElement | undefined;
let source = "";
export let style: IconVariant | undefined;
export const settings = {
	size: size.valueAsNumber,
	stroke: stroke.valueAsNumber,
	colour: "currentColor",
};

function render() {
	if (!style) return;
	source = svg(drawing(sample, style), settings);
	for (const stage of panel.querySelectorAll(".samples span")) {
		stage.innerHTML = source;
	}
	if (!active) return;
	details.hidden = false;
	const code = react(sample, style, settings);
	element('[aria-label="Copy SVG"]').dataset.copy = source;
	element('[aria-label="Copy JSX"]').dataset.copy = code.jsx;
	element('[aria-label="Copy import"]').dataset.copy = code.import;
	const cdn = details.querySelector<HTMLElement>(
		'[aria-label="Copy CDN URL pattern"]',
	);
	if (cdn)
		cdn.dataset.copy = `${origins.cdn}/<version>/icons/${style}/${sample}.svg`;
}

export function preview(name: IconName) {
	if (active || sample === name) return;
	sample = name;
	render();
}

export function setStyle(variant: IconVariant) {
	style = variant;
	stroke.hidden = variant === "solid";
	render();
}

function configure() {
	settings.size = size.valueAsNumber;
	settings.stroke = stroke.valueAsNumber;
	colour.toggleAttribute("data-auto", settings.colour === "currentColor");
	element("output[for=icon-size]").textContent = `${settings.size} px`;
	element("output[for=icon-stroke]").textContent = stroke.value;
	element(".colour span").textContent =
		settings.colour === "currentColor" ? "Auto" : settings.colour;
	grid.style.setProperty("--icon-size", `${size.value}px`);
	grid.style.setProperty("--icon-stroke", stroke.value);
	grid.style.setProperty("--icon-colour", settings.colour);
	render();
}

size.oninput = stroke.oninput = configure;
colour.oninput = () => {
	settings.colour = colour.value;
	configure();
};
element("#reset-icon").onclick = () => {
	size.value = size.defaultValue;
	stroke.value = stroke.defaultValue;
	colour.value = colour.defaultValue;
	settings.colour = "currentColor";
	configure();
};

export function dismiss(restore = true) {
	if (!active) return false;
	active.setAttribute("aria-expanded", "false");
	if (sheet.open) {
		sheet.close();
		element("#explorer .results").prepend(switcher);
		element("#preview").append(panel);
		document.body.append(feedback);
	}
	heading.textContent = "Preview";
	details.hidden = add.hidden = close.hidden = true;
	if (restore) active.focus();
	active = undefined;
	return true;
}

export function inspect(button: HTMLButtonElement) {
	active?.setAttribute("aria-expanded", "false");
	active = button;
	active.setAttribute("aria-expanded", "true");
	sample = button.value as IconName;
	add.dataset.name = sample;
	add.setAttribute(
		"aria-pressed",
		button.getAttribute("aria-pressed") ?? "false",
	);
	const entry = manifest.find(({ name }) => name === sample);
	heading.textContent = sample;
	element("#tags").textContent = entry?.tags.join(", ") || "None";
	element("#aliases").textContent = entry?.aliases.join(", ") || "None";
	error.textContent = "";
	add.hidden = close.hidden = false;
	render();
	if (mobile.matches) {
		element("#inspector .samples").before(switcher);
		sheet.append(panel, feedback);
		sheet.showModal();
		sheet.scrollTop = 0;
	}
	panel.scrollTop = 0;
	heading.focus({ preventScroll: true });
}

close.onclick = () => dismiss();
sheet.oncancel = () => dismiss();
mobile.onchange = () => dismiss();
element("#save-svg").onclick = () => {
	download(
		`${sample}-${style}.svg`,
		new Blob([source], { type: "image/svg+xml" }),
	);
};
savePng.onclick = async () => {
	const filename = `${sample}-${style}@${scale.value}x.png`;
	error.textContent = "";
	savePng.disabled = true;
	try {
		download(filename, await png(source, settings.size * Number(scale.value)));
	} catch {
		error.textContent = "PNG export failed. Try downloading the SVG.";
	} finally {
		savePng.disabled = false;
	}
};
