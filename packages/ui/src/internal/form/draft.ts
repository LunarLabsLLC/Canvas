import { useState } from "react";

export function useDraft<Value>(value: Value) {
	const [draft, setDraft] = useState<{ text: string; value: Value }>();
	const write = (text: string | undefined, beside: Value = value) =>
		setDraft(text === undefined ? undefined : { text, value: beside });
	return [
		draft && Object.is(draft.value, value) ? draft.text : undefined,
		write,
	] as const;
}
