import type { Options } from "../commands/options";
import type { Project } from "../project/config";
import { print } from "../terminal";
import { applyPlan } from "./apply";
import { planInstall, reportPlan, showConflicts } from "./plan";

export async function install(
	project: Project,
	names: string[],
	options: Options,
	restore: boolean,
) {
	const plan = await planInstall(project, names, {
		force: options.force,
		restore,
	});
	reportPlan(project, plan);
	if (options["dry-run"]) {
		showConflicts(plan);
		return print("Dry run. Nothing was written.");
	}
	await applyPlan(project, plan);
	print("Done.");
}
