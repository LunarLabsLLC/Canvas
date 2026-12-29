export type DismissReason = "escape-key" | "outside-press";

export interface Layer {
	content: HTMLElement;
	trigger?: HTMLElement | null;
	modal?: boolean;
	dismiss(reason: DismissReason, event: Event): void;
}

const layers: Layer[] = [];
let pressed: Layer[] = [];

const beside = ({ content }: Layer, { clientX, clientY }: PointerEvent) => {
	const { left, right, top, bottom } = content.getBoundingClientRect();
	return clientX < left || clientX > right || clientY < top || clientY > bottom;
};

const holds = (layer: Layer, event: PointerEvent) => {
	const target = event.target as Node;
	if (layer.modal && target === layer.content) return !beside(layer, event);
	return layer.content.contains(target) || !!layer.trigger?.contains(target);
};

function outside(event: PointerEvent) {
	const missed: Layer[] = [];
	for (const layer of [...layers].reverse()) {
		if (holds(layer, event) || (layer.modal && missed.length > 0)) break;
		missed.push(layer);
		if (layer.modal) break;
	}
	return missed;
}

function onPointerDown(event: PointerEvent) {
	pressed = event.button === 0 ? outside(event) : [];
}

function onPointerUp(event: PointerEvent) {
	for (const layer of pressed)
		if (layers.includes(layer) && !holds(layer, event))
			layer.dismiss("outside-press", event);
	pressed = [];
}

export function dismissTop(event: Event) {
	event.preventDefault();
	layers.at(-1)?.dismiss("escape-key", event);
}

function onKeyDown(event: KeyboardEvent) {
	if (event.key === "Escape" && !event.defaultPrevented && !event.isComposing)
		dismissTop(event);
}

export function addLayer(layer: Layer) {
	if (layers.length === 0) {
		document.addEventListener("pointerdown", onPointerDown, true);
		document.addEventListener("pointerup", onPointerUp, true);
		document.addEventListener("keydown", onKeyDown);
	}
	const inner = layers.findIndex(({ content }) =>
		layer.content.contains(content),
	);
	layers.splice(inner < 0 ? layers.length : inner, 0, layer);
	return () => {
		layers.splice(layers.indexOf(layer), 1);
		if (layers.length > 0) return;
		document.removeEventListener("pointerdown", onPointerDown, true);
		document.removeEventListener("pointerup", onPointerUp, true);
		document.removeEventListener("keydown", onKeyDown);
	};
}
