import * as React from "react";
import * as jsx from "react/jsx-runtime";
import * as ReactDOM from "react-dom";
import type { Values } from "../config/fields";
import { mount } from "./frame/render";

type Example = React.ComponentType<{ values: Values }>;
type Module = { exports: { default?: Example } };

const shared: Record<string, unknown> = {
	react: React,
	"react/jsx-runtime": jsx,
	"react-dom": ReactDOM,
};
const examples = new Map<string, Example>();

Object.assign(window, {
	defineExample(
		name: string,
		run: (module: Module, require: (id: string) => unknown) => void,
	) {
		const module: Module = { exports: {} };
		run(module, (id) => shared[id]);
		if (module.exports.default) examples.set(name, module.exports.default);
	},
});

function load(name: string) {
	return new Promise<void>((resolve, reject) => {
		const script = document.createElement("script");
		script.src = `components/${name}.js`;
		script.onload = () => resolve();
		script.onerror = reject;
		document.head.append(script);
	});
}

mount(async ({ name, values }) => {
	if (!examples.has(name)) await load(name);
	const Example = examples.get(name);
	if (!Example) throw new Error("Unknown component");
	return <Example values={values} />;
});
