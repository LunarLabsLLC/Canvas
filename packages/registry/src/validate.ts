import Ajv from "ajv";
import schema from "../schema/item.json";
import { namespace, type RegistryItem } from "./item";

const valid = new Ajv({ allErrors: true }).compile(schema);

const repeated = (values: string[]) =>
	values.filter((value, index) => values.indexOf(value) !== index);

export function validateItems(items: RegistryItem[]) {
	const names = items.map(({ name }) => `${namespace}${name}`);
	const targets = items.flatMap(({ files }) =>
		files.map(({ target }) => target),
	);
	const problems = [
		...repeated(names).map((name) => `${name} is defined twice`),
		...repeated(targets).map((target) => `${target} is written twice`),
		...items.flatMap((item) => [
			...(valid(item)
				? []
				: (valid.errors ?? []).map(
						({ instancePath, message }) =>
							`${item.name}${instancePath} ${message}`,
					)),
			...item.registryDependencies
				.filter((dependency) => !names.includes(dependency))
				.map((dependency) => `${item.name} depends on missing ${dependency}`),
		]),
	];
	if (problems.length > 0) throw new Error(problems.join("\n"));
}
