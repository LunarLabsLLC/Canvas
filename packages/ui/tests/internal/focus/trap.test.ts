import { expect, test } from "bun:test";
import { trapTab } from "../../../src/internal/focus/trap";

function modal(html: string) {
	const dialog = document.createElement("dialog");
	dialog.tabIndex = -1;
	dialog.innerHTML = html;
	document.body.replaceChildren(dialog);
	dialog.addEventListener("keydown", (event) => trapTab(event, dialog));
	return dialog;
}

const tabFrom = (element: HTMLElement, shiftKey = false) => {
	element.focus();
	const event = new KeyboardEvent("keydown", {
		key: "Tab",
		shiftKey,
		bubbles: true,
		cancelable: true,
	});
	element.dispatchEvent(event);
	return { handled: event.defaultPrevented, at: document.activeElement?.id };
};

const byId = (id: string) => document.getElementById(id) as HTMLElement;

test("Tab wraps at both ends and is left alone in between", () => {
	const dialog = modal(
		'<button id="first"></button><input id="middle"><a id="last" href="/"></a>',
	);
	expect(tabFrom(byId("last"))).toEqual({ handled: true, at: "first" });
	expect(tabFrom(byId("first"), true)).toEqual({ handled: true, at: "last" });
	expect(tabFrom(dialog, true)).toEqual({ handled: true, at: "last" });
	expect(tabFrom(byId("middle"))).toEqual({ handled: false, at: "middle" });
});

test("elements that cannot take focus are not edges", () => {
	modal(
		'<button disabled></button><button tabindex="-1"></button><button id="only"></button><div inert><button></button></div><input type="hidden">',
	);
	expect(tabFrom(byId("only"))).toEqual({ handled: true, at: "only" });
	expect(tabFrom(byId("only"), true)).toEqual({ handled: true, at: "only" });
});

test("a dialog with nothing to focus keeps focus on itself", () => {
	const dialog = modal("<p>Working</p>");
	dialog.id = "dialog";
	expect(tabFrom(dialog)).toEqual({ handled: true, at: "dialog" });
});

test("an inner dialog traps its own Tab", () => {
	modal('<button></button><dialog><button id="inner"></button></dialog>');
	expect(tabFrom(byId("inner"))).toEqual({ handled: false, at: "inner" });
});
