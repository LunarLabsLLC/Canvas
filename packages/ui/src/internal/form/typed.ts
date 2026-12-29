import { type RefObject, useEffect } from "react";
import { useDraft } from "./draft.js";
import { useFormEvent, useRevalidation } from "./events.js";
import { useProblem } from "./problem.js";

export type Resolution = { value: string } | { problem: string } | undefined;

export function useTypedValue({
	input,
	value,
	resolve,
	change,
}: {
	input: RefObject<HTMLInputElement | null>;
	value: string | null;
	resolve(text: string): Resolution;
	change(value: string | null, event: Event): boolean;
}) {
	const [draft, setDraft] = useDraft(value);
	const [problem, report] = useProblem(input);
	const write = (text: string | undefined) => {
		setDraft(text);
		report("");
	};
	const clear = () => write(undefined);
	useFormEvent("reset", input, clear);
	useRevalidation(input, value);
	useEffect(() => {
		if (draft === undefined) report("");
	});

	const commit = (event: Event, aloud = false) => {
		if (draft === undefined) return true;
		const typed = draft.trim();
		const next = typed ? resolve(typed) : { value: null };
		if (!next) return false;
		if ("value" in next) {
			clear();
			return change(next.value, event);
		}
		setDraft(draft, change(null, event) ? null : value);
		report(next.problem, aloud);
		return false;
	};
	return { draft, problem, write, clear, commit };
}
