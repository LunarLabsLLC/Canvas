import { type ComponentType, useEffect, useState } from "react";

const sources = import.meta.glob<{
	default: ComponentType<{ state?: string; onRetry: () => void }>;
}>("../../../../../packages/blocks/src/application/*/index.tsx", {
	eager: true,
});

export default function Live({ slug }: { slug: string }) {
	const Block =
		sources[`../../../../../packages/blocks/src/application/${slug}/index.tsx`]
			?.default;
	const [state, setState] = useState("degraded");
	useEffect(() => {
		setState(new URLSearchParams(location.search).get("state") ?? "degraded");
	}, []);
	if (!Block) throw new Error(`Missing block ${slug}`);
	return (
		<Block state={state} onRetry={() => location.replace(location.pathname)} />
	);
}
