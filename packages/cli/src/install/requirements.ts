import { spawnSync } from "node:child_process";
import type { RegistryItem } from "../../../registry/src/item";
import type { Project } from "../project/config";
import { frameworkNames } from "../project/detect";
import { packageRange, packageVersion } from "../project/packages";

export function checkFrameworks({ config }: Project, items: RegistryItem[]) {
	for (const { name, meta } of items)
		if (!meta.frameworks.includes(config.framework))
			throw new Error(
				`${name} needs ${meta.frameworks.map((framework) => frameworkNames[framework]).join(", ")}. This project uses ${frameworkNames[config.framework]}.${config.framework === "html" ? " Run canvas list --type css for styles that work without a framework." : ""}`,
			);
}

export function checkPeers({ root, config }: Project, items: RegistryItem[]) {
	for (const { name, meta } of items)
		for (const [peer, range] of Object.entries(meta.peerDependencies)) {
			const version = packageVersion(root, peer);
			if (version === undefined)
				throw new Error(
					`${name} needs ${peer} ${range}, which package.json does not list.${config.framework === "astro" ? " Run npx astro add react first." : ""}`,
				);
			if (Number.parseInt(version, 10) < Number(range.slice(2)))
				throw new Error(
					`${name} needs ${peer} ${range}. This project has ${version}.`,
				);
		}
}

const parsePackage = (dependency: string) => {
	const at = dependency.lastIndexOf("@");
	return { name: dependency.slice(0, at), version: dependency.slice(at + 1) };
};

export const missingPackages = (root: string, wanted: string[]) =>
	wanted.filter(
		(dependency) => !packageRange(root, parsePackage(dependency).name),
	);

export const differentPackages = (root: string, wanted: string[]) =>
	wanted.flatMap((dependency) => {
		const { name, version } = parsePackage(dependency);
		const present = packageVersion(root, name);
		return present && present !== version ? [{ name, version, present }] : [];
	});

export function installPackages(
	{ root, config: { packageManager } }: Project,
	packages: string[],
) {
	const command = packageManager === "npm" ? "install" : "add";
	const { status, error } = spawnSync(
		packageManager,
		[command, "-E", ...packages],
		{ cwd: root, stdio: "inherit", shell: process.platform === "win32" },
	);
	if (status !== 0)
		throw new Error(
			`${packageManager} ${command} failed${error ? `: ${error.message}` : ""}. No Canvas files were written.`,
		);
}
