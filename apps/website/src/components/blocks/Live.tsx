import type { ApiRequest } from "@lunarlabs/canvas-blocks/developer-tools/api-playground/index.tsx";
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
	const preview =
		file === "developer-tools/api-playground"
			? {
					onRequest: async (request: ApiRequest) => ({
						status: 200,
						body: JSON.stringify(request, null, 2),
					}),
				}
			: {};
	return (
		<Block
			{...preview}
			state={state}
			onRetry={() => location.replace(location.pathname)}
		/>
	);
}
