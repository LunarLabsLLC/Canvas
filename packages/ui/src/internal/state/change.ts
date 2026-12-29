import { useState } from "react";
import { useLatest } from "./latest.js";

export interface EventDetails<Reason extends string = string> {
	reason: Reason;
	event?: Event;
}

export interface ChangeDetails<Reason extends string = string>
	extends EventDetails<Reason> {
	returnValue?: string;
	cancel(): void;
	readonly canceled: boolean;
}

export type ChangeHandler<Value, Reason extends string = string> = (
	value: Value,
	details: ChangeDetails<Reason>,
) => void;

export function createDetails<Reason extends string>(
	reason: Reason,
	event?: Event,
	returnValue?: string,
): ChangeDetails<Reason> {
	let canceled = false;
	return {
		reason,
		event,
		returnValue,
		cancel: () => {
			canceled = true;
		},
		get canceled() {
			return canceled;
		},
	};
}

export function useControlled<Value, Reason extends string>(
	value: Value | undefined,
	initial: Value,
	onChange?: ChangeHandler<Value, Reason>,
) {
	const [own, setOwn] = useState({ value: initial });
	const current = value === undefined ? own.value : value;
	const latest = useLatest(current);
	const change = (
		next: Value,
		reason: Reason,
		event?: Event,
		returnValue?: string,
	) => {
		if (Object.is(next, latest.current)) return true;
		const details = createDetails(reason, event, returnValue);
		onChange?.(next, details);
		if (details.canceled) return false;
		latest.current = next;
		setOwn({ value: next });
		return true;
	};
	return [current, change, latest] as const;
}
