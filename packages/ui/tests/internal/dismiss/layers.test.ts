import { afterEach, expect, test } from "bun:test";
import { addLayer, type Layer } from "../../../src/internal/dismiss/layers";

const log: string[] = [];
const removals: (() => void)[] = [];

function layer(name: string, parent: Element = document.body, modal = false) {
	const content = document.createElement("div");
	const trigger = document.createElement("button");
	parent.append(trigger, content);
	const entry: Layer = {
		content,
		trigger,
		modal,
		dismiss: (reason) => {
			log.push(`${name} ${reason}`);
			remove();
		},
	};
	const remove = addLayer(entry);
	removals.push(remove);
	return { content, trigger };
}

afterEach(() => {
	for (const remove of removals.splice(0)) remove();
	log.length = 0;
	document.body.replaceChildren();
});

const pointer = (type: string, target: Element, init = {}) =>
	target.dispatchEvent(new PointerEvent(type, { bubbles: true, ...init }));
const press = (target: Element, init = {}) => {
	pointer("pointerdown", target, init);
	pointer("pointerup", target, init);
};
const pressEscape = (init = {}) => {
	const event = new KeyboardEvent("keydown", {
		key: "Escape",
		bubbles: true,
		cancelable: true,
		...init,
	});
	document.body.dispatchEvent(event);
	return event.defaultPrevented;
};

test("Escape closes one layer at a time, newest first", () => {
	const outer = layer("dialog", document.body, true);
	layer("popover", outer.content);
	expect(pressEscape()).toBe(true);
	expect(log).toEqual(["popover escape-key"]);
	pressEscape();
	expect(log).toEqual(["popover escape-key", "dialog escape-key"]);
	expect(pressEscape()).toBe(false);
});

test("Escape used by a control or an input method is left alone", () => {
	layer("popover");
	pressEscape({ isComposing: true });
	const input = document.createElement("input");
	document.body.append(input);
	input.addEventListener("keydown", (event) => event.preventDefault());
	input.dispatchEvent(
		new KeyboardEvent("keydown", {
			key: "Escape",
			bubbles: true,
			cancelable: true,
		}),
	);
	expect(log).toEqual([]);
});

test("a press outside closes, inside or on the trigger does not", () => {
	const { content, trigger } = layer("popover");
	press(content);
	press(trigger);
	press(document.body, { button: 2 });
	expect(log).toEqual([]);
	press(document.body);
	expect(log).toEqual(["popover outside-press"]);
});

test("a drag that starts or ends inside keeps the layer", () => {
	const { content } = layer("popover");
	pointer("pointerdown", content);
	pointer("pointerup", document.body);
	pointer("pointerdown", document.body);
	pointer("pointerup", content);
	expect(log).toEqual([]);
});

test("a press in the parent closes only the nested layer", () => {
	const outer = layer("outer");
	layer("inner", outer.content);
	press(outer.content);
	expect(log).toEqual(["inner outside-press"]);
});

test("a press outside both closes both", () => {
	const outer = layer("outer");
	layer("inner", outer.content);
	press(document.body);
	expect(log).toEqual(["inner outside-press", "outer outside-press"]);
});

test("a dialog under an open popover needs its own press", () => {
	const dialog = layer("dialog", document.body, true);
	layer("popover", dialog.content);
	press(document.body);
	expect(log).toEqual(["popover outside-press"]);
	press(document.body);
	expect(log).toEqual(["popover outside-press", "dialog outside-press"]);
});

test("a layer registered after its child still sits below it", () => {
	const content = document.createElement("div");
	const inner = document.createElement("div");
	content.append(inner);
	document.body.append(content);
	const dismiss = (name: string) => () => log.push(name);
	removals.push(
		addLayer({ content: inner, dismiss: dismiss("inner") }),
		addLayer({ content, dismiss: dismiss("outer") }),
	);
	pressEscape();
	expect(log).toEqual(["inner"]);
});
