import { type ComponentType, lazy, Suspense } from "react";

const sources = import.meta.glob<{
	default: ComponentType<{ state?: string }>;
}>("../../../../../packages/blocks/src/*/*/index.tsx");
export default function Live({ path }: { path: string }) {
	const load = sources[`../../../../../packages/blocks/src/${path}/index.tsx`];
	if (!load) throw new Error(`Missing block ${path}`);
	const Block = lazy(load);
	const state = new URLSearchParams(location.search).get("state") ?? undefined;
	return (
		<Suspense fallback={<p>Loading preview…</p>}>
			<Block state={state} />
		</Suspense>
	);
}
