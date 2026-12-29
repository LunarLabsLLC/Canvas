import {
	cloneElement,
	createElement,
	type ReactElement,
	type Ref,
	type RefCallback,
} from "react";
import { cx } from "../../lib/props.js";

type Props = Record<string, unknown>;

export type RenderProp =
	ReactElement | ((props: Record<string, unknown>) => ReactElement);

interface LazyElement {
	$$typeof: symbol;
	_init(payload: unknown): ReactElement<Props>;
	_payload: unknown;
}

const merged = new WeakMap<object, WeakMap<object, RefCallback<unknown>>>();

function attach(ref: Ref<unknown>, node: unknown): () => void {
	if (typeof ref !== "function") {
		if (ref) ref.current = node;
		return () => attach(ref, null);
	}
	const cleanup = ref(node);
	return typeof cleanup === "function" ? cleanup : () => ref(null);
}

export function mergeRefs<T>(
	first: Ref<T> | undefined,
	second: Ref<T> | undefined,
): Ref<T> | undefined {
	if (!first || !second) return first ?? second;
	const known = merged.get(first) ?? new WeakMap();
	merged.set(first, known);
	const both: RefCallback<T> =
		known.get(second) ??
		((node) => {
			const detach = [first, second].map((ref) =>
				attach(ref as Ref<unknown>, node),
			);
			return () => {
				for (const run of detach) run();
			};
		});
	known.set(second, both);
	return both;
}

export function mergeProps(ours: object, theirs: object): Props {
	const props: Props = { ...ours };
	for (const [name, value] of Object.entries(theirs)) {
		const own = props[name];
		if (value === undefined) continue;
		if (own === undefined) props[name] = value;
		else if (name === "className" || name === "aria-describedby")
			props[name] = cx(`${own}`, `${value}`);
		else if (name === "style") props[name] = { ...own, ...value };
		else if (name === "ref")
			props[name] = mergeRefs(own as Ref<unknown>, value as Ref<unknown>);
		else if (typeof own === "function" && typeof value === "function")
			props[name] = (event: Event, ...rest: unknown[]) => {
				value(event, ...rest);
				if (!event?.defaultPrevented) own(event, ...rest);
			};
		else props[name] = value;
	}
	return props;
}

export const idOf = (own: string | undefined, render?: RenderProp) =>
	own ??
	(typeof render === "object"
		? (render as ReactElement<{ id?: string } | undefined>).props?.id
		: undefined);

export function renderElement(
	tag: string,
	props: object,
	render?: RenderProp,
): ReactElement {
	if (!render) return createElement(tag, props);
	if (typeof render === "function") return render(props as Props);
	const lazy = render as unknown as LazyElement;
	const element =
		lazy.$$typeof === Symbol.for("react.lazy")
			? lazy._init(lazy._payload)
			: (render as ReactElement<Props>);
	return cloneElement(element, mergeProps(props, element.props));
}
