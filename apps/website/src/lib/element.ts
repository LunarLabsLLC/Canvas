export function element<T extends HTMLElement = HTMLElement>(selector: string) {
	const match = document.querySelector<T>(selector);
	if (!match) throw new Error(`Missing element ${selector}`);
	return match;
}
