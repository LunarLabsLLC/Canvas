import type { ComponentType } from "react";

const demos = import.meta.glob<ComponentType>("./demos/*/*.tsx", {
	eager: true,
	import: "default",
});

export default function Demo({ file }: { file: string }) {
	const Example = demos[`./demos/${file}.tsx`];
	if (!Example) throw new Error(`Missing demo ${file}`);
	return <Example />;
}
