import type { SemanticColorName } from "@lunarlabs/canvas-tokens";

export const pages = ["background", "surface", "surface-elevated"] as const;

const texts = [
	"text-primary",
	"text-secondary",
	"text-tertiary",
	"text-accent",
] as const;
const statuses = ["success", "warning", "error", "info"] as const;
const states = ["", "-hover", "-active"] as const;

export interface ContrastPair {
	foreground: SemanticColorName;
	background: SemanticColorName;
	page: (typeof pages)[number];
	kind: "text" | "interface" | "border";
}

export const exempt: readonly SemanticColorName[] = [
	"text-disabled",
	"disabled",
	"action-primary-disabled",
	"action-secondary-disabled",
];

export const pairs: readonly ContrastPair[] = pages.flatMap((page) => {
	const pair = (
		kind: ContrastPair["kind"],
		foreground: SemanticColorName,
		background: SemanticColorName,
	): ContrastPair => ({ foreground, background, page, kind });
	return [
		...([page, "hover", "selected"] as const).flatMap((ground) => [
			...texts.map((text) => pair("text", text, ground)),
			pair("interface", "focus-ring", ground),
		]),
		pair("interface", "border-strong", page),
		pair("border", "border", page),
		...statuses.flatMap((status) => [
			pair("text", `${status}-fg`, page),
			pair("text", `${status}-fg`, `${status}-bg`),
			pair("border", `${status}-border`, page),
		]),
		...(["primary", "secondary", "danger"] as const).flatMap((action) =>
			states.map((state) =>
				pair("text", `on-action-${action}`, `action-${action}${state}`),
			),
		),
	];
});
