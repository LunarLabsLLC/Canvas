import type { Theme } from "@lunarlabs/canvas-themes";
import {
	formatOklch,
	resolveColor,
	type SemanticColorName,
	toHex,
} from "@lunarlabs/canvas-tokens";

const statuses = ["success", "warning", "error", "info"] as const;

const groups: Record<string, SemanticColorName[]> = {
	Pages: ["background", "surface", "surface-elevated", "selected"],
	Text: ["text-primary", "text-secondary", "text-tertiary", "text-accent"],
	"Borders and focus": ["border", "border-strong", "focus-ring"],
	Actions: (["primary", "danger"] as const).flatMap((action) => [
		`action-${action}` as const,
		`action-${action}-hover` as const,
		`action-${action}-active` as const,
		`on-action-${action}` as const,
	]),
	Status: statuses.flatMap((status) => [
		`${status}-fg` as const,
		`${status}-bg` as const,
		`${status}-border` as const,
	]),
};

export const roleItems = Object.entries(groups).map(([label, items]) => ({
	type: "group" as const,
	label,
	items,
}));

export const themeLabel = (name: string) =>
	name === "oled"
		? "OLED"
		: name === "oled-true-black"
			? "OLED true black"
			: name.charAt(0).toUpperCase() + name.slice(1).replaceAll("-", " ");

const resolved = ({ colors, palette }: Theme, role: SemanticColorName) =>
	resolveColor(colors[role], palette);

export const roleHex = (theme: Theme, role: SemanticColorName) =>
	toHex({ ...resolved(theme, role), alpha: 1 });

export const roleCss = (theme: Theme, role: SemanticColorName) =>
	formatOklch(resolved(theme, role));
