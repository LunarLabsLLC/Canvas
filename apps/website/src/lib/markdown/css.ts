import type { Example } from "../examples";
import { fence } from "./format";
import { cssPackage } from "./install";

export const cssMarkdown = ({
	title,
	description,
	code,
	usage,
	access,
	classes,
}: Example) =>
	[
		`# ${title}`,
		description,
		"## HTML",
		fence("html", code),
		"## Usage",
		usage,
		`Classes: ${classes.map((name) => `\`${name}\``).join(", ")}`,
		"## Accessibility",
		access,
		"## Installation",
		"Canvas CSS isn’t on npm yet. [Build and register the package](/docs.md) before linking it in your project.",
		fence("sh", cssPackage.link),
		fence("css", cssPackage.stylesheet),
	].join("\n\n");
