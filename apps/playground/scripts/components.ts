import {
	isJsxAttribute,
	isJsxElement,
	isJsxOpeningElement,
	isJsxSelfClosingElement,
	isJsxText,
	type Node,
} from "typescript/ast";
import { API } from "typescript/async";
import type { Component, Prop } from "../../website/src/lib/react/types";
import type { Field, Recipe, Value } from "../src/config/fields";

const ranges: Record<string, number[]> = {
	delay: [0, 1500, 50],
	closeDelay: [0, 1000, 50],
	sideOffset: [0, 32, 1],
	alignOffset: [-32, 32, 1],
	maxVisible: [1, 8, 1],
	pageCount: [4, 50, 1],
	siblings: [0, 4, 1],
	boundaries: [0, 3, 1],
	length: [3, 10, 1],
	"Progress.value": [0, 100, 1],
	"Slider.step": [1, 10, 1],
	"TimePicker.step": [1, 30, 1],
	"TrendChart.height": [96, 320, 8],
	"BarChart.height": [96, 320, 8],
};
const text = new Set([
	"placeholder",
	"defaultValue",
	"content",
	"aria-label",
	"filename",
	"caption",
	"description",
	"emptyText",
	"loadingText",
	"name",
]);
const skip = new Set([
	"open",
	"checked",
	"visible",
	"collapsed",
	"current",
	"keepMounted",
	"tableShown",
	"defaultOpen",
	"dismissible",
	"closeOnOutsidePress",
]);

function control(
	part: string,
	prop: Prop,
	literal?: string,
): Field | undefined {
	const { name, type } = prop;
	if (
		(name === "wrap" && part === "CodeBlock") ||
		skip.has(name) ||
		(name === "name" && part !== "Avatar")
	)
		return;
	const key = `${part}.${name}`;
	const label = name
		.replace(/([A-Z])/g, " $1")
		.replace(/^./, (letter) => letter.toUpperCase());
	const field: Field = { key, label };
	const range = ranges[key] ?? ranges[name];
	const choices = type
		.split(" | ")
		.filter((item) => /^(?:"[\w-]+"|\d+)$/.test(item))
		.map((item) => JSON.parse(item) as Value);
	const raw = literal ?? prop.default;
	if (raw && /^(?:"[^"]*"|true|false|-?\d+)$/.test(raw))
		field.initial = JSON.parse(raw);
	if (range) {
		field.range = range;
		if (field.initial === undefined)
			field.initial = part === "TimePicker" ? 30 : 0;
	} else if (choices.length > 1) field.choices = choices;
	else if (type === "boolean" || name === "defaultChecked")
		field.initial ??= false;
	else if (
		(!text.has(name) && !(literal && (name === "label" || name === "title"))) ||
		(type !== "string" && typeof field.initial !== "string") ||
		(name === "defaultValue" && !/^(Input|SearchInput|Textarea)$/.test(part))
	)
		return;
	return field;
}

const single = new Set(["button", "badge", "icon-button"]);
const output = new URL("../../website/src/generated/", import.meta.url);

export async function studioComponents(
	reference: Component[],
	directory: string,
) {
	const api = new API({ cwd: directory });
	const recipes: Recipe[] = [];
	try {
		for (const { name, title, category, parts } of reference) {
			const path = `${directory}/${category}/${name}.tsx`;
			let source = await Bun.file(path).text();
			if (name === "sparkline")
				source = source.replace(
					/(const columns:.+?)(export default function Demo\(\) \{)/s,
					"$2\n$1",
				);
			const { sourceFile } = await api.createSourceFile(path, source);
			const seen = new Set<string>();
			const fields: Field[] = [];
			const edits: { from: number; to: number; code: string }[] = [];
			const replace = (node: Node, code: string) =>
				edits.push({ from: node.getStart(), to: node.getEnd(), code });
			function visit(node: Node): void {
				if (isJsxOpeningElement(node) || isJsxSelfClosingElement(node)) {
					const tag = node.tagName.getText();
					const part = parts.find((item) => item.name === tag);
					if (!part || seen.has(tag)) return;
					seen.add(tag);
					const attrs = node.attributes.properties.filter(isJsxAttribute);
					const props = [...part.props];
					for (const attribute of attrs) {
						const name = attribute.name.getText();
						if (text.has(name) && !props.some((prop) => prop.name === name))
							props.push({
								name,
								type: "string",
								required: false,
								description: "",
							});
					}
					const parent = node.parent;
					if (parent && isJsxElement(parent) && parent.children.length === 1) {
						const child = parent.children[0];
						if (child && isJsxText(child) && child.getText().trim()) {
							const key = `${tag}.children`;
							fields.push({
								key,
								label: "Label",
								initial: child.getText().trim(),
							});
							replace(child, `{values["${key}"]}`);
						}
					}
					let add = "";
					for (const prop of props) {
						const attribute = attrs.find(
							(item) => item.name.getText() === prop.name,
						);
						const literal =
							attribute &&
							(attribute.initializer?.getText().replace(/^\{(.*)\}$/, "$1") ??
								"true");
						if (literal && !/^(?:"[^"]*"|true|false|\d+)$/.test(literal))
							continue;
						const field = control(tag, prop, literal);
						if (!field) continue;
						fields.push(field);
						const code = `${prop.name}={values["${field.key}"]}`;
						if (attribute) replace(attribute, code);
						else add += ` ${code}`;
					}
					if (add)
						edits.push({
							from: node.tagName.getEnd(),
							to: node.tagName.getEnd(),
							code: add,
						});
				}
				node.forEachChild(visit);
			}
			sourceFile.forEachChild(visit);
			for (const { from, to, code } of edits.sort((a, b) => b.from - a.from))
				source = source.slice(0, from) + code + source.slice(to);
			if (single.has(name)) {
				const tag = parts[0]?.name;
				const element = source.match(
					new RegExp(`<${tag}\\b[^]*?</${tag}>`),
				)?.[0];
				if (!element) throw new Error(name);
				source = source
					.replace(/<Inline>.*<\/Inline>/s, element)
					.replace(", Settings, Trash", "")
					.replace(", Inline", "")
					.replace("Inline, ", "");
			}
			if (name === "skeleton" || name === "spinner") {
				fields.push({
					key: "style.size",
					label: "Size",
					range: [12, 64, 2],
					initial: 20,
				});
				source = source
					.replace("height: 20", 'height: values["style.size"]')
					.replace(
						"<Spinner ",
						'<Spinner style={{fontSize:values["style.size"]}} ',
					);
			}
			if (!fields.length) throw new Error(`No Studio controls for ${name}`);
			const types = fields.map(
				({ key, choices, initial }) =>
					`"${key}"${initial === undefined ? "?" : ""}: ${choices?.map((value) => JSON.stringify(value)).join(" | ") ?? typeof (initial ?? "")}`,
			);
			source = source.replace(
				"function Demo()",
				`function Demo({values}: {values: {${types.join(";")}}})`,
			);
			await Bun.write(new URL(`studio/${name}.tsx`, output), source);
			recipes.push({ name, title, category, fields });
		}
	} finally {
		await api.close();
	}
	await Bun.write(new URL("studio.json", output), JSON.stringify(recipes));
}
