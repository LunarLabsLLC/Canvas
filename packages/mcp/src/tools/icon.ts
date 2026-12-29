import type { Data, IconStyle } from "../data";
import { unknown } from "../find";

export function drawIcon(data: Data, name: string, style: IconStyle) {
	const icon =
		data.icons.find((entry) => entry.name === name) ??
		data.icons.find((entry) => entry.aliases.includes(name));
	if (!icon) throw unknown(data, name, "icon");
	return [
		icon.svg[style].trim(),
		`Icon ${icon.name}, ${style} style. It is hidden from screen readers, so name the control or text beside it. \`canvas add icons/${style}\` installs every icon in this style.`,
	];
}
