export interface Metadata {
	title: string;
	description: string;
	accessibility: string[];
}

export function matchMetadata(
	kind: string,
	names: readonly string[],
	metadata: Record<string, Metadata>,
): (name: string) => Metadata {
	const missing = names.filter((name) => !Object.hasOwn(metadata, name));
	const stale = Object.keys(metadata).filter((name) => !names.includes(name));
	const problems = [
		...missing.map((name) => `${kind} "${name}" has no metadata`),
		...stale.map((name) => `${kind} metadata "${name}" has no source`),
	];
	if (problems.length > 0) throw new Error(problems.join("\n"));
	return (name) => metadata[name] as Metadata;
}
