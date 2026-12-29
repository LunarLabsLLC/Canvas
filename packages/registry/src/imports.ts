const specifiers = /(\bfrom\s*|\bimport\s*\(?\s*)(["'])([^"']+)\2/g;

export const replaceImports = (
	source: string,
	replace: (specifier: string) => string,
) =>
	source.replace(
		specifiers,
		(_, lead: string, quote: string, specifier: string) =>
			`${lead}${quote}${replace(specifier)}${quote}`,
	);
