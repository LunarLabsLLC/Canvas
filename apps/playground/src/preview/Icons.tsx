import "../config/icons";
import {
	type IconName,
	type IconVariant,
	icons,
} from "@lunarlabs/canvas-icons";
import { svg } from "../../../website/src/lib/icons/drawing";
import { mount } from "./frame/render";

mount(({ name, values }) => {
	const source = svg(icons[name as IconName][values.style as IconVariant], {
		colour: String(values.colour),
		size: Number(values.size),
		stroke: Number(values.stroke),
	});
	return (
		<img alt={name} src={`data:image/svg+xml,${encodeURIComponent(source)}`} />
	);
});
