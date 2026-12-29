import generated from "../../generated/documents.json";

export const documents: Record<string, string> = generated;

export function documentOf(href: string) {
	const document = documents[href];
	if (!document) throw new Error(`${href} has no Markdown page`);
	return document;
}
