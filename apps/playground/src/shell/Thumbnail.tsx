import type { IconName } from "@lunarlabs/canvas-icons";
import { drawing } from "../../../website/src/lib/icons/styles";

export default function Thumbnail({ name }: { name: string }) {
	return (
		<span
			className="thumbnail"
			style={{
				maskImage: `url("data:image/svg+xml,${encodeURIComponent(drawing(name as IconName, "linear"))}")`,
			}}
		/>
	);
}
