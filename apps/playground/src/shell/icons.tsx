import chevronDown from "@lunarlabs/canvas-icons/linear/chevron-down.svg?raw";
import close from "@lunarlabs/canvas-icons/linear/close.svg?raw";
import code from "@lunarlabs/canvas-icons/linear/code.svg?raw";
import command from "@lunarlabs/canvas-icons/linear/command.svg?raw";
import download from "@lunarlabs/canvas-icons/linear/download.svg?raw";
import droplet from "@lunarlabs/canvas-icons/linear/droplet.svg?raw";
import external from "@lunarlabs/canvas-icons/linear/external.svg?raw";
import grid from "@lunarlabs/canvas-icons/linear/grid.svg?raw";
import layers from "@lunarlabs/canvas-icons/linear/layers.svg?raw";
import link from "@lunarlabs/canvas-icons/linear/link.svg?raw";
import monitor from "@lunarlabs/canvas-icons/linear/monitor.svg?raw";
import moon from "@lunarlabs/canvas-icons/linear/moon.svg?raw";
import phone from "@lunarlabs/canvas-icons/linear/phone.svg?raw";
import play from "@lunarlabs/canvas-icons/linear/play.svg?raw";
import refresh from "@lunarlabs/canvas-icons/linear/refresh.svg?raw";
import ruler from "@lunarlabs/canvas-icons/linear/ruler.svg?raw";
import search from "@lunarlabs/canvas-icons/linear/search.svg?raw";
import sliders from "@lunarlabs/canvas-icons/linear/sliders.svg?raw";
import sun from "@lunarlabs/canvas-icons/linear/sun.svg?raw";
import tablet from "@lunarlabs/canvas-icons/linear/tablet.svg?raw";
import waveform from "@lunarlabs/canvas-icons/linear/waveform.svg?raw";

interface Props {
	size?: number;
	className?: string;
}

function icon(source: string) {
	const paths = Array.from(source.matchAll(/ d="([^"]+)"/g), ([, d]) => d);
	return ({ size = 24, className }: Props) => (
		<svg
			aria-hidden="true"
			className={className}
			viewBox="0 0 24 24"
			width={size}
			height={size}
			color="currentColor"
			fill="none"
			stroke="currentColor"
			strokeLinecap="butt"
			strokeLinejoin="round"
			strokeWidth="1.5"
		>
			{paths.map((d) => (
				<path key={d} d={d} />
			))}
		</svg>
	);
}

export const ChevronDown = icon(chevronDown);
export const Close = icon(close);
export const Code = icon(code);
export const Command = icon(command);
export const Download = icon(download);
export const Droplet = icon(droplet);
export const External = icon(external);
export const Grid = icon(grid);
export const Layers = icon(layers);
export const Link = icon(link);
export const Monitor = icon(monitor);
export const Moon = icon(moon);
export const Phone = icon(phone);
export const Play = icon(play);
export const Refresh = icon(refresh);
export const Ruler = icon(ruler);
export const Search = icon(search);
export const Sliders = icon(sliders);
export const Sun = icon(sun);
export const Tablet = icon(tablet);
export const Waveform = icon(waveform);
