import { expect, test } from "bun:test";
import {
	blurReveal,
	characterTransition,
	counter,
	gradientText,
	rotatingWords,
	scramble,
	splitText,
	textReveal,
	typing,
} from "../../src";

function phrase(text: string) {
	const el = document.createElement("h2");
	el.dir = "rtl";
	el.textContent = text;
	return el;
}

test("graphemes, whitespace and right-to-left text survive splitting and cleanup", () => {
	const text = "é 👩🏽‍💻  مرحبا";
	const el = phrase(text);
	const original = el.firstChild;
	const { parts, restore } = splitText(el);
	expect(parts.map((part) => part.textContent)).toEqual([
		"é",
		"👩🏽‍💻",
		"م",
		"ر",
		"ح",
		"ب",
		"ا",
	]);
	expect(
		parts.every((part) => part.getAttribute("aria-hidden") === "true"),
	).toBe(true);
	expect(el.firstChild?.textContent).toBe(text);
	expect(el.lastChild?.textContent).toBe(text);
	expect(el.dir).toBe("rtl");
	restore();
	expect(el.firstChild).toBe(original);
	const words = splitText(el, "words");
	expect(words.parts).toHaveLength(3);
	words.restore();
	const lines = splitText(phrase("One\nTwo"), "lines");
	expect(lines.parts.map((part) => part.textContent)).toEqual(["One\n", "Two"]);
	lines.restore();
});

test("the counter exposes one formatted target and restores the previous value", () => {
	const el = phrase("Previous");
	const stop = counter(el, 1234.5, {
		locale: "de-DE",
		format: { minimumFractionDigits: 2 },
		reducedMotion: "always",
	});
	expect(el.firstChild?.textContent).toBe("1.234,50");
	expect(el.querySelector('[aria-hidden="true"]')?.textContent).toBe(
		"1.234,50",
	);
	expect(el.style.fontVariantNumeric).toBe("tabular-nums");
	stop();
	expect(el.textContent).toBe("Previous");
});

test("text treatments restore the original nodes on interruption", () => {
	const effects = [
		typing,
		scramble,
		textReveal,
		blurReveal,
		gradientText,
		(el: HTMLElement) => characterTransition(el, "Start"),
		(el: HTMLElement) => rotatingWords(el, ["Next"]),
	];
	for (const effect of effects) {
		const el = phrase("Final");
		const node = el.firstChild;
		const stop = effect(el);
		expect(el.firstChild?.textContent).toBe("Final");
		stop();
		expect(el.childNodes).toHaveLength(1);
		expect(el.firstChild).toBe(node);
	}
});

test("reduced motion never exposes intermediate text", () => {
	const el = phrase("Reached");
	const reduced = { reducedMotion: "always" } as const;
	for (const stop of [
		typing(el, reduced),
		scramble(el, reduced),
		rotatingWords(el, ["Ignored"], reduced),
		characterTransition(el, "Before", reduced),
		textReveal(el, reduced),
		blurReveal(el, reduced),
	]) {
		expect(el.textContent).toBe("Reached");
		stop();
	}
});
