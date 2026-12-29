import { cliNote } from "../../../../apps/website/src/lib/markdown/install";
import type { Data } from "../data";
import { itemOf } from "./item";

export function installCommand(data: Data, names: string[]) {
	const items = [...new Set(names)].map((name) => itemOf(data, name));
	const packages = [...new Set(items.flatMap((item) => item.packages))].sort();
	return [
		`\`\`\`sh\ncanvas add ${items.map((item) => item.name).join(" ")}\n\`\`\``,
		"Run `canvas init` once in the project first. Add `--dry-run` to see the plan without writing files.",
		cliNote.replace("this page", "this answer"),
		...(packages.length > 0 ? [`npm packages: ${packages.join(", ")}`] : []),
	].join("\n\n");
}
