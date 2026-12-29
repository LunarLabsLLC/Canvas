import { CodeBlock } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<CodeBlock
			files={[
				{ filename: "bun", code: "bun run build" },
				{ filename: "npm", code: "npm run build" },
				{ filename: "pnpm", code: "pnpm build" },
			]}
			labels={{ files: "Package manager" }}
		/>
	);
}
