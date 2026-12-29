export type PropText = string | [description: string, initial: string];

export interface Docs {
	parts: Record<string, Record<string, PropText>>;
	keyboard?: [keys: string, action: string][];
	pattern?: { name: string; url: string };
	variants?: Record<string, string>;
	html?: string;
	usage?: string;
}

export const apg = (name: string, slug: string) => ({
	name,
	url: `https://www.w3.org/WAI/ARIA/apg/patterns/${slug}/`,
});
