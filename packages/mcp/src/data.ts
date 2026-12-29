export const itemTypes = [
	"ui",
	"css",
	"block",
	"motion",
	"theme",
	"icon",
] as const;
export type ItemType = (typeof itemTypes)[number];

export const iconStyles = [
	"linear",
	"solid",
	"duotone",
	"rounded",
	"sharp",
] as const;
export type IconStyle = (typeof iconStyles)[number];

export interface Item {
	name: string;
	type: ItemType;
	title: string;
	description: string;
	keywords: string[];
	frameworks: string[];
	requires: string[];
	packages: string[];
	accessibility: string[];
	pages: string[];
}

export interface Icon {
	name: string;
	category: string;
	tags: string[];
	aliases: string[];
	svg: Record<IconStyle, string>;
}

export interface Data {
	items: Item[];
	icons: Icon[];
	pages: Record<string, string>;
}
