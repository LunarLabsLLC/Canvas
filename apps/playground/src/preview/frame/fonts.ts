import type { ThemeSettings } from "@lunarlabs/canvas-themes";
import { fontChoices } from "../../../../website/src/lib/themes/fonts";

export function loadFonts(fonts: ThemeSettings["fonts"]) {
	for (const role of ["body", "heading", "mono"] as const) {
		const font = fonts?.[role]?.[0];
		const choices = fontChoices[role];
		const choice = font
			? choices.find((item) => item.label === font)
			: choices[0];
		if (!choice?.source || document.getElementById(choice.source)) continue;
		const link = document.createElement("link");
		link.id = choice.source;
		link.rel = "stylesheet";
		link.href = `${choice.source}.css`;
		document.head.append(link);
	}
}
