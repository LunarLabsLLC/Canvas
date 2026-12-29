import { useSyncExternalStore } from "react";

const isApple = () => /mac|iphone|ipad|ipod/i.test(navigator.platform);

export const useApple = () =>
	useSyncExternalStore(
		() => () => {},
		isApple,
		() => false,
	);

const symbols: Record<string, string> = {
	mod: "⌘",
	meta: "⌘",
	ctrl: "⌃",
	alt: "⌥",
	shift: "⇧",
};

const capital = (key: string) => key.charAt(0).toUpperCase() + key.slice(1);

const parse = (shortcut: string) => shortcut.toLowerCase().split("+");

export const formatShortcut = (shortcut: string, apple: boolean) =>
	parse(shortcut)
		.map((key) =>
			apple
				? (symbols[key] ?? capital(key))
				: capital(key === "mod" ? "ctrl" : key),
		)
		.join(apple ? "" : "+");

export const ariaShortcut = (shortcut: string, apple: boolean) =>
	parse(shortcut)
		.map((key) => {
			if (key === "mod") return apple ? "Meta" : "Control";
			return key === "ctrl" ? "Control" : capital(key);
		})
		.join("+");

export function matchesShortcut(shortcut: string, event: KeyboardEvent) {
	const keys = parse(shortcut);
	const mod = keys.includes("mod");
	return (
		event.key.toLowerCase() === keys.at(-1) &&
		event.altKey === keys.includes("alt") &&
		event.shiftKey === keys.includes("shift") &&
		event.ctrlKey === (keys.includes("ctrl") || (mod && !isApple())) &&
		event.metaKey === (keys.includes("meta") || (mod && isApple()))
	);
}
