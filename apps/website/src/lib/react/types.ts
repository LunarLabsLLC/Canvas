export interface Prop {
	name: string;
	type: string;
	default?: string;
	required: boolean;
	description: string;
}

export interface Part {
	name: string;
	props: Prop[];
	native?: string;
}

export interface Variant {
	title: string;
	file: string;
}

export interface Component {
	name: string;
	title: string;
	description: string;
	category: string;
	examples: Variant[];
	dependencies: string[];
	styles: string[];
	parts: Part[];
	keyboard: [keys: string, action: string][];
	accessibility: string[];
	pattern?: { name: string; url: string };
	html?: string;
	usage?: string;
}
