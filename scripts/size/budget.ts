export interface Size {
	package: string;
	entry: string;
	gzip: number;
}
export type Budgets = Record<string, Record<string, number>>;

const roomy = (bytes: number) => Math.ceil((bytes * 1.1) / 256) / 4;

export function propose(sizes: Size[]) {
	const budgets: Budgets = {};
	for (const { package: name, entry, gzip } of sizes) {
		budgets[name] ??= {};
		budgets[name][entry] = roomy(gzip);
	}
	return budgets;
}

export function problems(sizes: Size[], budgets: Budgets) {
	const found = sizes.flatMap(({ package: name, entry, gzip }) => {
		const limit = budgets[name]?.[entry];
		if (limit === undefined) return [`${name}: ${entry} has no size budget`];
		return gzip > limit * 1024
			? [
					`${name}: ${entry} is ${(gzip / 1024).toFixed(2)} KiB, over its budget of ${limit} KiB`,
				]
			: [];
	});
	for (const [name, entries] of Object.entries(budgets))
		for (const entry of Object.keys(entries))
			if (!sizes.some((size) => size.package === name && size.entry === entry))
				found.push(`${name}: ${entry} has a budget but no longer exists`);
	return found;
}
