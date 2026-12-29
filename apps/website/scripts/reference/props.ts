import {
	isBindingElement,
	isFunctionDeclaration,
	isIdentifier,
	isObjectBindingPattern,
	isPropertySignatureDeclaration,
	isStringLiteral,
} from "typescript/ast";
import {
	API,
	type Checker,
	type Symbol as Member,
	type NodeHandle,
	type Project,
	SignatureKind,
	SymbolFlags,
	TypeFormatFlags,
} from "typescript/async";

export interface ExtractedProp {
	name: string;
	type: string;
	default?: string;
	required: boolean;
}

export interface ExtractedPart {
	name: string;
	props: ExtractedProp[];
	native?: string;
}

const elements: Record<string, string> = {
	HTMLAnchorElement: "a",
	HTMLButtonElement: "button",
	HTMLDialogElement: "dialog",
	HTMLDivElement: "div",
	HTMLHeadingElement: "h2",
	HTMLHRElement: "hr",
	HTMLInputElement: "input",
	HTMLOListElement: "ol",
	HTMLParagraphElement: "p",
	HTMLSpanElement: "span",
	HTMLTextAreaElement: "textarea",
	HTMLUListElement: "ul",
};

const forwarded =
	/^(className|style|id|ref|children|aria-.*|autoFocus|onBlur|onFocus)$/;
const format = TypeFormatFlags.NoTruncation | TypeFormatFlags.InTypeAlias;

async function defaultsOf(member: Member, project: Project) {
	const defaults = new Map<string, string | undefined>();
	const handle = member.valueDeclaration as NodeHandle | undefined;
	const declaration = await handle?.resolve(project);
	if (!declaration || !isFunctionDeclaration(declaration)) return defaults;
	const pattern = declaration.parameters[0]?.name;
	if (!pattern || !isObjectBindingPattern(pattern)) return defaults;
	for (const element of pattern.elements) {
		if (!isBindingElement(element) || element.dotDotDotToken) continue;
		const key = element.propertyName ?? element.name;
		if (!key || !(isIdentifier(key) || isStringLiteral(key))) continue;
		defaults.set(key.text, element.initializer?.getText());
	}
	return defaults;
}

async function declaredType(member: Member, project: Project) {
	const declaration = await (
		member.declarations[0] as NodeHandle | undefined
	)?.resolve(project);
	return declaration && isPropertySignatureDeclaration(declaration)
		? declaration.type?.getText()
		: undefined;
}

async function typeText(checker: Checker, project: Project, member: Member) {
	const type = await checker.getTypeOfSymbol(member);
	const full = await checker.typeToString(type, undefined, format);
	let text = full.replace(/ \| undefined$/, "");
	if (/^[A-Z]\w*$/.test(text)) {
		const present = await checker.getNonNullableType(type);
		text = await checker.typeToString(present, undefined, format);
	}
	if (text.includes("ReactPortal")) return "ReactNode";
	if (text.length > 160) return (await declaredType(member, project)) ?? text;
	return text
		.replaceAll(
			/ReactElement<unknown, [^|)]*\| JSXElementConstructor<any>>/g,
			"ReactElement",
		)
		.replaceAll("Record<string, unknown>", "object")
		.replace(/ & \{\}$/, "")
		.replaceAll(" | undefined", "");
}

async function partOf(
	checker: Checker,
	project: Project,
	name: string,
	member: Member,
): Promise<ExtractedPart | undefined> {
	const type = await checker.getTypeOfSymbol(member);
	const [signature] = await checker.getSignaturesOfType(
		type,
		SignatureKind.Call,
	);
	if (!signature) return;
	const [parameter] = await signature.getParameters();
	const props: ExtractedProp[] = [];
	const native: string[] = [];
	let element: string | undefined;
	if (parameter) {
		const input = await checker.getTypeOfSymbol(parameter);
		const defaults = await defaultsOf(member, project);
		for (const prop of await checker.getPropertiesOfType(input)) {
			if (prop.name === "ref") {
				const ref = await checker.typeToString(
					await checker.getTypeOfSymbol(prop),
				);
				element = ref.match(/Ref<(HTML\w*Element)>/)?.[1];
			}
			const own = prop.declarations.some(
				({ path }) => !path.includes("/node_modules/"),
			);
			const initial = defaults.get(prop.name);
			const handled = defaults.has(prop.name) && !forwarded.test(prop.name);
			if (!own && initial === undefined && !handled) {
				native.push(prop.name);
				continue;
			}
			const optional = !!(prop.flags & SymbolFlags.Optional);
			props.push({
				name: prop.name,
				type: await typeText(checker, project, prop),
				...(initial !== undefined && { default: initial }),
				required: !optional,
			});
		}
	}
	return {
		name,
		props,
		...(native.length > 0 && { native: nativeText(element, native) }),
	};
}

function nativeText(element: string | undefined, names: string[]) {
	if (names.length <= 12) return `Also accepts ${names.sort().join(", ")}.`;
	const tag = element && elements[element];
	return tag
		? `Also accepts every other native <${tag}> attribute.`
		: "Also accepts every other native HTML attribute.";
}

export async function extractParts(ui: string, paths: string[]) {
	const api = new API({ cwd: ui });
	try {
		const config = `${ui}/tsconfig.json`;
		const snapshot = await api.createSnapshot({ openProjects: [config] });
		const project = snapshot.getConfiguredProject(config);
		if (!project) throw new Error(`Cannot open ${config}`);
		const { checker, program } = project;
		const parts = new Map<string, ExtractedPart[]>();
		for (const path of paths) {
			const source = await program.getSourceFile(`${ui}/src/${path}`);
			if (!source) throw new Error(`${path} is not part of ${config}`);
			const module = await checker.getSymbolOfSourceFile(source.fileName);
			if (!module) throw new Error(`${path} has no exports`);
			const found: ExtractedPart[] = [];
			for (const member of await checker.getExportsOfModule(module)) {
				if (!/^[A-Z]/.test(member.name)) continue;
				const target =
					member.flags & SymbolFlags.Alias
						? await checker.getAliasedSymbol(member)
						: member;
				if (!(target.flags & SymbolFlags.Function)) continue;
				const part = await partOf(checker, project, member.name, target);
				if (part) found.push(part);
			}
			if (found.length === 0)
				throw new Error(`No props extracted from ${path}`);
			parts.set(path, found);
		}
		return parts;
	} finally {
		await api.close();
	}
}
