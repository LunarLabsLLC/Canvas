import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server.browser";
import type { Values } from "../../config/fields";
import type { Config } from "../../config/share";

const examples = import.meta.glob<ComponentType<{ values: Values }>>(
	"../../../../website/src/generated/studio/*.tsx",
	{ import: "default" },
);

export async function html({ name, values }: Config) {
	const example =
		examples[`../../../../website/src/generated/studio/${name}.tsx`];
	if (!example) throw new Error("Unknown component");
	const Example = await example();
	return renderToStaticMarkup(<Example values={values} />);
}
