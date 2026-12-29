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
		"Install the package, then import the stylesheet.",
		fence("sh", cssPackage.install),
		fence("css", cssPackage.stylesheet),
	].join("\n\n");
