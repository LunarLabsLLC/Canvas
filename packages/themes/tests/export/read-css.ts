import postcss, { type Rule } from "postcss";

export type Variables = Record<string, string>;

export function readRules(css: string): Record<string, Variables> {
	const rules: Record<string, Variables> = {};
	postcss.parse(css).walkRules((rule: Rule) => {
		const parent = rule.parent;
		const media = parent?.type === "atrule" ? `@${parent.params} ` : "";
		const variables: Variables = {};
		rule.walkDecls(({ prop, value }) => {
			variables[prop] = value.trim();
		});
		rules[`${media}${rule.selector}`] = variables;
	});
	return rules;
}

export function resolveVariable(variables: Variables, name: string): string {
	const value = variables[name];
	if (value === undefined) throw new Error(`${name} is not declared`);
	const reference = /^var\((--[\w-]+)\)$/.exec(value)?.[1];
	return reference ? resolveVariable(variables, reference) : value;
}
