import type { Data } from "../data";
import { itemOf } from "./item";

export function installCommand(data: Data, names: string[]) {
	const items = [...new Set(names)].map((name) => itemOf(data, name));
	const packages = [...new Set(items.flatMap((item) => item.packages))].sort();
	return [
		`\`\`\`sh\nnpx @lunarlabs/canvas add ${items.map((item) => item.name).join(" ")}\n\`\`\``,
		"Run `npx @lunarlabs/canvas init` once in the project first. Add `--dry-run` to see the plan without writing files.",
		...(packages.length > 0 ? [`npm packages: ${packages.join(", ")}`] : []),
	].join("\n\n");
}
