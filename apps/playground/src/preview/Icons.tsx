import type { IconName, IconVariant } from "@lunarlabs/canvas-icons";
import { svg } from "../../../website/src/lib/icons/drawing";
import { mount } from "./render";

mount(({ name, values }) => {
	const source = svg(name as IconName, values.style as IconVariant, {
		colour: String(values.colour),
		size: Number(values.size),
		stroke: Number(values.stroke),
	});
	return (
		<img alt={name} src={`data:image/svg+xml,${encodeURIComponent(source)}`} />
	);
});
