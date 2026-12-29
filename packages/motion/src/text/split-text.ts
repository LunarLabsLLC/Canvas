import { graphemes, textLayer } from "../internal/text.js";

export type SplitBy = "chars" | "words" | "lines";

function lines(node: Text) {
	const range = node.ownerDocument.createRange();
	const result: string[] = [];
	let top: number | undefined,
		index = 0;
	for (const char of graphemes(node.data)) {
		range.setStart(node, index);
		index += char.length;
		range.setEnd(node, index);
		const y = range.getBoundingClientRect().top;
		if (top !== y || result.at(-1)?.endsWith("\n")) result.push("");
		top = y;
		result[result.length - 1] += char;
	}
	return result;
}

export function splitText(element: HTMLElement, by: SplitBy = "chars") {
	const text = element.textContent ?? "";
	const { visual, restore, label } = textLayer(element);
	const content = element.ownerDocument.createTextNode(text);
	if (by === "lines") label.replaceChildren(content);
	const segments =
		by === "lines"
			? lines(content)
			: by === "words"
				? text.split(/(\s+)/u).filter(Boolean)
				: graphemes(text);
	const parts = segments.map((segment) => {
		const part = element.ownerDocument.createElement("span");
		part.setAttribute("aria-hidden", "true");
		part.textContent = segment;
		return part;
	});
	visual.append(...parts);
	return { parts: parts.filter((part) => part.textContent.trim()), restore };
}

export function characterSlots(element: HTMLElement) {
	const { parts, restore } = splitText(element);
	const letters = parts.map((part) => part.textContent);
	const slots = parts.map((part) => {
		const slot = element.ownerDocument.createElement("span");
		Object.assign(part.style, { position: "relative", visibility: "hidden" });
		Object.assign(slot.style, {
			position: "absolute",
			visibility: "visible",
			insetInlineStart: "0",
		});
		part.append(slot);
		return slot;
	});
	return { parts: slots, letters, restore };
}
