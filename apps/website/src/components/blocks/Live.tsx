import { type ComponentType, useEffect, useState } from "react";

const sources = import.meta.glob<
	ComponentType<{ state?: string; onRetry: () => void }>
>(
	"../../../../../packages/blocks/src/{application,developer-tools}/*/index.tsx",
	{ eager: true, import: "default" },
);

export default function Live({
	file,
	monitoring,
}: {
	file: string;
	monitoring: boolean;
}) {
	const Block = sources[`../../../../../packages/blocks/src/${file}/index.tsx`];
	const [state, setState] = useState<string | undefined>(
		monitoring ? "degraded" : undefined,
	);
	useEffect(() => {
		const state = new URLSearchParams(location.search).get("state");
		if (state && state !== "ready") setState(state);
	}, []);
	if (!Block) throw new Error(`Missing block ${file}`);
	return (
		<Block state={state} onRetry={() => location.replace(location.pathname)} />
	);
}
