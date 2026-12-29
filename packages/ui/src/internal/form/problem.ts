import { type RefObject, use, useState } from "react";
import { FieldScope } from "./field.js";

export function useProblem(input: RefObject<HTMLInputElement | null>) {
	const field = use(FieldScope);
	const [problem, setProblem] = useState("");
	const report = (message: string, aloud = false) => {
		const element = input.current;
		if (!element || (!message && !problem)) return;
		element.setCustomValidity(message);
		setProblem(message);
		field?.report(message ? element : undefined);
		if (message && aloud && !field?.ids("message")) element.reportValidity();
	};
	return [problem, report] as const;
}
