import { type ComponentType, useEffect, useState } from "react";

const sources = import.meta.glob<
	ComponentType<{ state?: string; onRetry: () => void }>
>(
	"../../../../../packages/blocks/src/{application,developer-tools}/*/index.tsx",
	{ eager: true, import: "default" },
);

export default function Live({ file }: { file: string }) {
	const Block = sources[`../../../../../packages/blocks/src/${file}/index.tsx`];
	const [state, setState] = useState("degraded");
	useEffect(() => {
		setState(new URLSearchParams(location.search).get("state") ?? "degraded");
	}, []);
	if (!Block) throw new Error(`Missing block ${file}`);
	return (
		<Block state={state} onRetry={() => location.replace(location.pathname)} />
	);
}
