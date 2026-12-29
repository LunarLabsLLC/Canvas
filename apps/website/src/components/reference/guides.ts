import Accessibility from "../contributing/Accessibility.astro";
import Architecture from "../contributing/Architecture.astro";
import Components from "../contributing/Components.astro";
import Releases from "../contributing/Releases.astro";
import Sizes from "../contributing/Sizes.astro";
import Ai from "./Ai.astro";
import Installation from "./Installation.astro";
import Themes from "./Themes.astro";
import Tokens from "./Tokens.astro";

export const guides = {
	"/docs/": Installation,
	"/docs/tokens/": Tokens,
	"/docs/themes/": Themes,
	"/docs/ai/": Ai,
	"/docs/contributing/architecture/": Architecture,
	"/docs/contributing/components/": Components,
	"/docs/contributing/accessibility/": Accessibility,
	"/docs/contributing/releases/": Releases,
	"/docs/contributing/sizes/": Sizes,
};

export const guideOf = (href: string) =>
	Object.hasOwn(guides, href) ? guides[href as keyof typeof guides] : undefined;
