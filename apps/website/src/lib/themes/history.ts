import type { ThemeSettings } from "@lunarlabs/canvas-themes";

const MERGE_WINDOW = 800;
const MAX_STEPS = 100;

interface Edit {
	control: string;
	at: number;
}

export interface ThemeHistory {
	past: ThemeSettings[];
	present: ThemeSettings;
	future: ThemeSettings[];
	last?: Edit;
}

export type HistoryAction =
	| ({ type: "edit"; change: Partial<ThemeSettings> } & Edit)
	| { type: "replace"; settings: ThemeSettings }
	| { type: "undo" | "redo" };

export const startHistory = (present: ThemeSettings): ThemeHistory => ({
	past: [],
	present,
	future: [],
});

export function themeHistory(
	{ past, present, future, last }: ThemeHistory,
	action: HistoryAction,
): ThemeHistory {
	const push = (next: ThemeSettings) => ({
		past: [...past, present].slice(-MAX_STEPS),
		present: next,
		future: [],
	});
	if (action.type === "replace") return push(action.settings);
	if (action.type === "edit") {
		const { control, at, change } = action;
		const next = { ...present, ...change };
		const merges = last?.control === control && at - last.at < MERGE_WINDOW;
		return merges
			? { past, present: next, future: [], last: { control, at } }
			: { ...push(next), last: { control, at } };
	}
	const [from, to] = action.type === "undo" ? [past, future] : [future, past];
	const target = from.at(-1);
	if (!target) return { past, present, future };
	const rest = from.slice(0, -1);
	const other = [...to, present];
	return action.type === "undo"
		? { past: rest, present: target, future: other }
		: { past: other, present: target, future: rest };
}
