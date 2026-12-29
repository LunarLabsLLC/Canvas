import type { IconName, IconVariant } from "@lunarlabs/canvas-icons";
import { element } from "../../element";
import { download, png, svg } from "../drawing";
import { settings, style } from "../inspector";
import { drawing, load } from "../styles";
import { zip } from "./zip";

const toggle = element("#select-mode");
const tray = element("#selection");
const list = element("#selected-icons");
const open = element<HTMLButtonElement>("#export-selection");
const dialog = element<HTMLDialogElement>("#export-dialog");
const format = element<HTMLSelectElement>("#format");
const options = Array.from(dialog.querySelectorAll("input"));
const save = element<HTMLButtonElement>("#save-selection");
const status = element("#export-status");
const add = element("#select-icon");
export const selected = new Set<IconName>();
export let selecting = false;

export function selectionMode(enabled: boolean) {
	selecting = enabled;
	toggle.setAttribute("aria-pressed", String(enabled));
	element("#select-mode span").textContent = enabled ? "Done" : "Select";
	tray.hidden = !enabled && !selected.size;
}

export function renderTray() {
	const count = selected.size;
	tray.hidden = !count && !selecting;
	open.disabled = !count;
	element("#clear-selection").hidden = !count;
	element("#selected-count").textContent = count
		? `${count} selected`
		: "Choose icons to export";
	list.replaceChildren(
		...Array.from(selected, (name) => {
			const button = document.createElement("button");
			button.type = "button";
			button.className = "icon-button";
			button.title = `Remove ${name}`;
			button.setAttribute("aria-label", button.title);
			button.value = name;
			if (style) button.innerHTML = drawing(name, style);
			return button;
		}),
	);
}

export function setupSelection(
	buttons: Map<IconName, HTMLButtonElement>,
	sync: () => void,
) {
	const names = new URLSearchParams(location.search)
		.get("selected")
		?.split(",");
	for (const name of names ?? []) {
		const button = buttons.get(name as IconName);
		if (!button) continue;
		selected.add(name as IconName);
		button.setAttribute("aria-pressed", "true");
	}
	renderTray();

	function change(name: IconName) {
		if (selected.has(name)) selected.delete(name);
		else selected.add(name);
		buttons.get(name)?.setAttribute("aria-pressed", String(selected.has(name)));
		if (add.dataset.name === name)
			add.setAttribute("aria-pressed", String(selected.has(name)));
		renderTray();
		sync();
	}

	toggle.onclick = () => selectionMode(!selecting);
	add.onclick = () => change(add.dataset.name as IconName);
	list.onclick = (event) => {
		const button =
			event.target instanceof Element && event.target.closest("button");
		if (!button) return;
		const index = Array.from(list.children).indexOf(button);
		change(button.value as IconName);
		const next = list.children.item(index) ?? list.lastElementChild;
		if (next instanceof HTMLElement) next.focus();
		else toggle.focus();
	};
	element("#clear-selection").onclick = () => {
		for (const name of selected)
			buttons.get(name)?.setAttribute("aria-pressed", "false");
		selected.clear();
		add.setAttribute("aria-pressed", "false");
		selectionMode(false);
		renderTray();
		sync();
		toggle.focus();
	};
	return change;
}

function chosen() {
	return options
		.filter((input) => input.checked)
		.map((input) => input.value as IconVariant);
}

function update() {
	const count = chosen().length * selected.size;
	const sprite = format.value === "sprite";
	save.disabled = !count;
	element("#save-selection span").textContent = sprite
		? "Download sprite"
		: "Download ZIP";
	status.textContent = count
		? `${count} ${sprite ? "symbol" : "file"}${count === 1 ? "" : "s"}`
		: "Choose a style";
}

open.onclick = () => {
	for (const input of options) input.checked = input.value === style;
	element("#export-title").textContent =
		`Export ${selected.size} ${selected.size === 1 ? "icon" : "icons"}`;
	update();
	dialog.showModal();
};
dialog.onchange = update;
element("#export-dialog .icon-button").onclick = () => dialog.close();

save.onclick = async () => {
	const files = new Map<string, Uint8Array<ArrayBuffer>>();
	const symbols: string[] = [];
	const encoder = new TextEncoder();
	const scale = format.value === "png2" ? 2 : 1;
	const variants = chosen();
	save.disabled = format.disabled = true;
	for (const input of options) input.disabled = true;
	save.setAttribute("aria-busy", "true");
	try {
		for (const variant of variants) {
			await load(variant);
			for (const name of selected) {
				const source = svg(drawing(name, variant), settings);
				if (format.value === "sprite") {
					symbols.push(
						source
							.replace(
								/^<svg width="\d+" height="\d+"/,
								`<symbol id="${variant}-${name}"`,
							)
							.replace("</svg>", "</symbol>"),
					);
				} else if (format.value === "svg") {
					files.set(`${variant}/${name}.svg`, encoder.encode(source));
				} else {
					const image = await png(source, settings.size * scale);
					if (!dialog.open) return;
					files.set(
						`${variant}/${name}.png`,
						new Uint8Array(await image.arrayBuffer()),
					);
					status.textContent = `${files.size} of ${variants.length * selected.size}`;
				}
			}
		}
		if (symbols.length) {
			const sprite = `<svg xmlns="http://www.w3.org/2000/svg">${symbols.join("")}</svg>`;
			download(
				"canvas-sprite.svg",
				new Blob([sprite], { type: "image/svg+xml" }),
			);
		} else {
			download("canvas-icons.zip", zip(files));
		}
		dialog.close();
	} catch {
		status.textContent = "Export failed. Try another format.";
	} finally {
		save.disabled = format.disabled = false;
		for (const input of options) input.disabled = false;
		save.removeAttribute("aria-busy");
	}
};
