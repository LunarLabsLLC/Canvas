import {
	type IconName,
	type IconVariant,
	icons,
} from "@lunarlabs/canvas-icons";

export type Settings = {
	size: number;
	stroke: number;
	colour: string;
};

export function svg(
	name: IconName,
	style: IconVariant,
	{ size, stroke, colour }: Settings,
) {
	return icons[name][style]
		.replace("<svg ", `<svg width="${size}" height="${size}" `)
		.replace(/stroke-width="[^"]+"/, `stroke-width="${stroke}"`)
		.replaceAll("currentColor", colour);
}

export function react(
	name: IconName,
	style: IconVariant,
	{ size, stroke, colour }: Settings,
) {
	const component = name.replace(/(^|-)([a-z])/g, (_, __, letter) =>
		letter.toUpperCase(),
	);
	const weight = style === "solid" ? "" : ` strokeWidth={${stroke}}`;
	return {
		import: `import { ${component} } from "@lunarlabs/canvas-icons/react";`,
		jsx: `<${component} variant="${style}" size={${size}} color="${colour}"${weight} />`,
	};
}

export function download(filename: string, blob: Blob) {
	const link = document.createElement("a");
	link.download = filename;
	link.href = URL.createObjectURL(blob);
	link.click();
	setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export async function png(source: string, pixels: number) {
	const image = new Image();
	image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`;
	await image.decode();
	const canvas = document.createElement("canvas");
	canvas.width = canvas.height = pixels;
	const context = canvas.getContext("2d");
	if (!context) throw new Error("Canvas unavailable");
	context.drawImage(image, 0, 0, pixels, pixels);
	return new Promise<Blob>((resolve, reject) => {
		canvas.toBlob((blob) =>
			blob ? resolve(blob) : reject(new Error("PNG unavailable")),
		);
	});
}
