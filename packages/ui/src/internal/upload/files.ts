export type RejectionReason = "type" | "size" | "count";

export interface FileRejection {
	file: File;
	reason: RejectionReason;
}

export interface FileLimits {
	accept?: string;
	maxFiles?: number;
	maxSize?: number;
}

const units = ["kilobyte", "megabyte", "gigabyte"] as const;
const thousand = 1000;

export const keyOf = ({ name, size, lastModified }: File) =>
	`${name}/${size}/${lastModified}`;

function accepts(accept: string | undefined, { name, type }: File) {
	const kinds = accept?.toLowerCase().match(/[^\s,]+/g);
	if (!kinds) return true;
	return kinds.some((kind) => {
		if (kind.startsWith(".")) return name.toLowerCase().endsWith(kind);
		return kind.endsWith("/*")
			? type.startsWith(kind.slice(0, -1))
			: type === kind;
	});
}

export function addFiles(
	files: readonly File[],
	added: readonly File[],
	{ accept, maxFiles = Number.POSITIVE_INFINITY, maxSize }: FileLimits,
) {
	const next = maxFiles === 1 ? [] : [...files];
	const known = new Set(next.map(keyOf));
	const rejections: FileRejection[] = [];
	for (const file of added) {
		if (known.has(keyOf(file))) continue;
		if (!accepts(accept, file)) rejections.push({ file, reason: "type" });
		else if (maxSize !== undefined && file.size > maxSize)
			rejections.push({ file, reason: "size" });
		else if (next.length >= maxFiles)
			rejections.push({ file, reason: "count" });
		else {
			next.push(file);
			known.add(keyOf(file));
		}
	}
	const kept = next.length === 0 ? [...files] : next;
	return { files: kept, rejections };
}

export const droppedFiles = ({ items }: DataTransfer) =>
	[...items].flatMap((item) => {
		const file = item.webkitGetAsEntry?.()?.isDirectory
			? null
			: item.getAsFile();
		return file ?? [];
	});

export function fillInput(
	input: HTMLInputElement | null,
	files: readonly File[],
) {
	if (!input || (files.length === 0 && !input.files?.length)) return;
	const transfer = new DataTransfer();
	for (const file of files) transfer.items.add(file);
	input.files = transfer.files;
}

export function sizeText(size: number, locale: string) {
	const power = Math.min(
		units.length,
		Math.max(1, Math.floor(Math.log10(Math.max(size, 1)) / 3)),
	);
	return new Intl.NumberFormat(locale, {
		style: "unit",
		unit: units[power - 1] ?? "gigabyte",
		maximumFractionDigits: 1,
	}).format(size && Math.max(0.1, size / thousand ** power));
}
