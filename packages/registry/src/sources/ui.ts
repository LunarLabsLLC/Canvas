import { parse, posix } from "node:path";
import { Glob } from "bun";
import { replaceImports } from "../imports";
import {
	anyFramework,
	namespace,
	type RegistryFile,
	type RegistryItem,
	reactFrameworks,
} from "../item";
import { type Metadata, matchMetadata } from "../metadata/metadata";
import { cssItemsFor } from "./css";
import { checkTokenImports, tokenModules } from "./tokens";

interface Module {
	item: string;
	path: string;
	target: string;
	source: string;
}

export interface UiManifest {
	dependencies?: Record<string, string>;
	peerDependencies?: Record<string, string>;
}

const place = (path: string): Pick<Module, "item" | "target"> => {
	const { base, name, ext } = parse(path);
	const [folder, ...rest] = path.split("/");
	if (folder === "internal")
		return {
			item: `internal/${parse(rest[0] ?? "").name}`,
			target: `@lib/canvas/${rest.join("/")}`,
		};
	return ext === ".tsx"
		? { item: name, target: `@components/canvas/${base}` }
		: { item: `lib/${name}`, target: `@lib/canvas/${base}` };
};

const aliasOf = (target: string) =>
	`@/${target.slice(1).replace(/\.tsx?$/, "")}`;

const packageOf = (specifier: string) =>
	specifier
		.split("/")
		.slice(0, specifier.startsWith("@") ? 2 : 1)
		.join("/");

const sharedMetadata = (item: string): Metadata => {
	const name = item.split("/").pop() ?? "";
	return {
		title: `${name.charAt(0).toUpperCase()}${name.slice(1)} helpers`,
		description: `Shared ${name} code that Canvas components import.`,
		accessibility: [],
	};
};

function motionPlace(path: string) {
	const { base, name } = parse(path);
	const token = path.startsWith("../");
	const item = token
		? "lib/motion-tokens"
		: path.startsWith("internal/")
			? `lib/motion-${name}`
			: path.startsWith("react/")
				? "motion/presence"
				: `motion/${name}`;
	const file = token ? `tokens/${base}` : path;
	return { item, target: `@lib/canvas/motion/${file}` };
}

export async function uiItems(
	root: string,
	manifest: UiManifest,
	metadata: Record<string, Metadata>,
	owners: Map<string, string>,
	sourcePackage: "ui" | "motion" = "ui",
): Promise<RegistryItem[]> {
	const modules = new Map<string, Module>();
	const motion = sourcePackage === "motion";
	const paths = [...new Glob("**/*.{ts,tsx}").scanSync(root)];
	if (motion)
		paths.push(
			"../../tokens/src/emit/spring.ts",
			"../../tokens/src/scale/motion.ts",
		);
	for (const path of paths.sort()) {
		if (path === "index.ts") continue;
		modules.set(path, {
			...(motion ? motionPlace(path) : place(path)),
			path,
			source: await Bun.file(`${root}/${path}`).text(),
		});
	}

	const members = Map.groupBy(modules.values(), ({ item }) => item);
	const publicItem = (name: string) =>
		motion ? name.startsWith("motion/") : !name.includes("/");
	const names = [...members.keys()].filter(publicItem);
	const describe = matchMetadata("Component", names, metadata);

	const resolve = (from: string, specifier: string) => {
		const path = posix
			.join(posix.dirname(from), specifier)
			.replace(/\.js$/, "");
		const module = modules.get(`${path}.ts`) ?? modules.get(`${path}.tsx`);
		if (!module) throw new Error(`${from} imports missing ${specifier}`);
		return module;
	};

	const items = [...members].map(([name, group]): RegistryItem => {
		const dependencies = new Set<string>();
		const peers = new Map<string, string>();
		const linked = new Set<string>();

		const addPackage = (path: string, packageName: string) => {
			const version = manifest.dependencies?.[packageName];
			const peer = manifest.peerDependencies?.[packageName];
			if (version) dependencies.add(`${packageName}@${version}`);
			else if (peer) peers.set(packageName, peer);
			else throw new Error(`${path} imports undeclared ${packageName}`);
		};

		const files = group.map(({ path, target, source }): RegistryFile => {
			checkTokenImports(path, source);
			if (path.endsWith(".tsx")) addPackage(path, "react");
			const content = replaceImports(source, (specifier) => {
				const token = tokenModules[specifier as keyof typeof tokenModules];
				if (token) {
					linked.add(token.item);
					return aliasOf(token.target);
				}
				if (!specifier.startsWith(".")) {
					addPackage(path, packageOf(specifier));
					return specifier;
				}
				const module = resolve(path, specifier);
				if (module.item !== name) linked.add(module.item);
				return aliasOf(module.target);
			});
			return {
				path: posix.join("packages", sourcePackage, "src", path),
				type: target.startsWith("@lib") ? "registry:lib" : "registry:ui",
				target,
				content,
			};
		});

		const css = motion
			? []
			: [
					...new Set(
						group.flatMap(({ path, source }) =>
							cssItemsFor(source, owners, path),
						),
					),
				].sort();
		const component = publicItem(name);
		const { title, description, accessibility } = component
			? describe(name)
			: sharedMetadata(name);
		return {
			name,
			type: component && !motion ? "registry:ui" : "registry:lib",
			title,
			description,
			categories: [
				component ? (group[0]?.path.split("/")[0] ?? "") : "internals",
			],
			dependencies: [...dependencies].sort(),
			registryDependencies: [...linked, ...css]
				.sort()
				.map((dependency) => `${namespace}${dependency}`),
			files,
			meta: {
				type: component ? sourcePackage : "lib",
				version: "",
				frameworks:
					motion && !peers.has("react") ? anyFramework : reactFrameworks,
				accessibility,
				css: { items: css, tokens: [] },
				peerDependencies: Object.fromEntries([...peers].sort()),
			},
		};
	});

	const used = Object.values(tokenModules).filter((module) =>
		items.some(({ registryDependencies }) =>
			registryDependencies.includes(namespace + module.item),
		),
	);
	const shared = used.map(
		({
			item: name,
			title,
			description,
			path,
			target,
			content,
		}): RegistryItem => ({
			name,
			type: "registry:lib",
			title,
			description,
			categories: ["internals"],
			dependencies: [],
			registryDependencies: [],
			files: [{ path, type: "registry:lib", target, content }],
			meta: {
				type: "lib",
				version: "",
				frameworks: reactFrameworks,
				accessibility: [],
				css: { items: [], tokens: [] },
				peerDependencies: {},
			},
		}),
	);
	return [...items, ...shared];
}
