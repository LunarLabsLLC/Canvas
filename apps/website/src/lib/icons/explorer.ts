import {
	type IconName,
	type IconVariant,
	icons,
	styles,
} from "@lunarlabs/canvas-icons";
import { element } from "../element";
import {
	renderTray,
	selected,
	selecting,
	selectionMode,
	setupSelection,
} from "./export/selection";
import { dismiss, inspect, preview, setStyle, style } from "./inspector";
import { search, suggestions } from "./search";

const grid = element("#icon-grid");
const field = element<HTMLInputElement>("#icon-search");
const category = element<HTMLSelectElement>("#category");
const categories = document.querySelectorAll<HTMLButtonElement>(
	"#explorer nav button",
);
const variants = document.querySelectorAll<HTMLInputElement>(
	'input[name="variant"]',
);
const empty = element("#no-results");
const count = element("#result-count");
const buttons = new Map(
	Array.from(
		grid.querySelectorAll("button"),
		(button) => [button.value as IconName, button] as const,
	),
);
const toggleSelection = setupSelection(buttons, sync);
let current = grid.querySelector("button");

function sync() {
	const url = new URL(location.href);
	for (const [key, value] of Object.entries({
		q: field.value,
		selected: [...selected].join(","),
		category: category.value,
		style: style === styles[0] ? "" : style,
	})) {
		if (value) url.searchParams.set(key, value);
		else url.searchParams.delete(key);
	}
	if (url.href !== location.href) history.replaceState(null, "", url);
}

function focusable(button: HTMLButtonElement | null) {
	if (current) current.tabIndex = -1;
	current = button;
	if (current) current.tabIndex = 0;
}

function filter() {
	dismiss(false);
	const names = search(field.value, category.value);
	const results = names.flatMap((name) => buttons.get(name) ?? []);
	grid.replaceChildren(...results);
	focusable(results[0] ?? null);
	count.textContent = `${results.length} ${results.length === 1 ? "icon" : "icons"}`;
	empty.hidden = results.length !== 0;
	if (!empty.hidden) {
		const options = suggestions(field.value, category.value).map((alias) => {
			const button = document.createElement("button");
			button.type = "button";
			button.textContent = alias;
			button.onclick = () => {
				field.value = alias;
				filter();
				field.focus();
			};
			return button;
		});
		element("#no-results div").replaceChildren(...options);
	}
	sync();
}

function changeCategory(value: string) {
	category.value = value;
	for (const button of categories)
		button.setAttribute("aria-pressed", String(button.value === value));
	filter();
}
function changeStyle(variant: IconVariant) {
	if (style === variant) return;
	setStyle(variant);
	renderTray();
	for (const [name, button] of buttons) {
		const drawing = button.querySelector("svg");
		if (drawing) drawing.outerHTML = icons[name][variant];
	}
	sync();
}

for (const button of categories)
	button.onclick = () => changeCategory(button.value);
category.onchange = () => changeCategory(category.value);
for (const input of variants)
	input.onchange = () => changeStyle(input.value as IconVariant);
field.oninput = filter;
field.onkeydown = (event) => {
	if (event.key === "ArrowDown" || event.key === "Enter") {
		event.preventDefault();
		current?.focus();
	}
};
element("#clear-filters").onclick = () => {
	field.value = "";
	changeCategory("");
	field.focus();
};

for (const [name, button] of buttons) {
	button.onpointerenter = () => preview(name);
	button.onfocus = () => {
		focusable(button);
		preview(name);
	};
	button.onclick = (event) => {
		if (selecting || event.ctrlKey || event.metaKey || event.shiftKey)
			toggleSelection(name);
		else inspect(button);
	};
}

grid.onkeydown = (event) => {
	if (!(event.target instanceof HTMLButtonElement)) return;
	if (event.key === " " || event.key === "Enter") {
		event.preventDefault();
		if (event.repeat) return;
		if (event.key === " ") toggleSelection(event.target.value as IconName);
		else inspect(event.target);
		return;
	}
	const columns = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
	const index = Array.prototype.indexOf.call(grid.children, event.target);
	const last = grid.childElementCount - 1;
	const positions: Record<string, number> = {
		ArrowLeft: index - 1,
		ArrowRight: index + 1,
		ArrowDown: index + columns,
		ArrowUp: index - columns,
		Home: 0,
		End: last,
	};
	const next = positions[event.key];
	if (next === undefined) return;
	event.preventDefault();
	const target = grid.children.item(Math.max(0, Math.min(last, next)));
	if (target instanceof HTMLButtonElement) target.focus();
};

document.addEventListener("keydown", (event) => {
	if (
		event.metaKey ||
		event.ctrlKey ||
		event.altKey ||
		event.isComposing ||
		document.querySelector("dialog[open], .menu[aria-expanded=true]")
	)
		return;
	if (event.key === "/" && event.target !== field) {
		event.preventDefault();
		field.focus();
		field.select();
	}
	if (event.key === "Escape") {
		event.preventDefault();
		if (dismiss()) return;
		if (field.value) {
			field.value = "";
			filter();
			field.focus();
		} else if (selecting) selectionMode(false);
		else if (category.value) {
			changeCategory("");
			field.focus();
		}
	}
});

const params = new URLSearchParams(location.search);
field.value = params.get("q")?.slice(0, field.maxLength) ?? "";
const initialCategory = params.get("category");
const initialStyle =
	styles.find((value) => value === params.get("style")) ?? styles[0];
category.value =
	Array.from(categories).find((button) => button.value === initialCategory)
		?.value ?? "";
for (const input of variants) input.checked = input.value === initialStyle;
changeStyle(initialStyle);
changeCategory(category.value);
