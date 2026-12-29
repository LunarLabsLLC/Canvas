import {
	fontChoices,
	nearestWeight,
} from "../../../../website/src/lib/themes/fonts";

const choices = Object.values(fontChoices).flat();

function load(element: Element | null) {
	if (!element) return;
	const { fontFamily, fontWeight } = getComputedStyle(element);
	const family = fontFamily
		.split(",")[0]
		?.trim()
		.replace(/^["']|["']$/g, "");
	const choice = choices.find(({ label }) => label === family);
	const weight = nearestWeight(choice?.weights ?? [], Number(fontWeight));
	const id = `${choice?.source}-${weight}`;
	if (!weight || document.getElementById(id)) return;
	const link = document.createElement("link");
	link.id = id;
	link.rel = "stylesheet";
	link.href = `fonts/${id}.css`;
	document.head.append(link);
}

export function loadFonts() {
	const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
	while (texts.nextNode())
		if (texts.currentNode.nodeValue?.trim())
			load(texts.currentNode.parentElement);
	document.querySelectorAll("input, textarea").forEach(load);
}

const observer = new MutationObserver(loadFonts);

export function watchFonts() {
	loadFonts();
	observer.observe(document.body, {
		childList: true,
		characterData: true,
		subtree: true,
	});
}
