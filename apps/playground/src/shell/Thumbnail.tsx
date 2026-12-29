import { type IconName, icons } from "@lunarlabs/canvas-icons";

export default function Thumbnail({ name }: { name: string }) {
	return (
		<span
			className="thumbnail"
			style={{
				maskImage: `url("data:image/svg+xml,${encodeURIComponent(icons[name as IconName].linear)}")`,
			}}
		/>
	);
}
