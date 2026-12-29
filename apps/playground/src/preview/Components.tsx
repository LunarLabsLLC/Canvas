import type { ComponentType } from "react";
import { componentDemos } from "../../../website/src/generated/component-demos";
import type { Values } from "../config/fields";
import { mount } from "./render";

mount(({ name, values }) => {
	const Example = componentDemos[
		name as keyof typeof componentDemos
	] as ComponentType<{ values: Values }>;
	return <Example values={values} />;
});
