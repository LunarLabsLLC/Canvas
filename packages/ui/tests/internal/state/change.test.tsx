import { expect, mock, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { useControlled } from "../../../src/internal/state/change";

test("a second change before the next render is not lost", () => {
	const onChange = mock();
	const { result } = renderHook(() =>
		useControlled(undefined, false, (next) => onChange(next)),
	);
	const [, change] = result.current;
	act(() => {
		change(true, "hover");
		change(false, "press");
	});
	expect(result.current[0]).toBe(false);
	expect(onChange.mock.calls).toEqual([[true], [false]]);
});

test("a controlled value asks again after its owner refused", () => {
	const onChange = mock();
	const { result } = renderHook(() =>
		useControlled(false, false, (next) => onChange(next)),
	);
	for (const _ of [1, 2])
		act(() => {
			result.current[1](true, "press");
		});
	expect(result.current[0]).toBe(false);
	expect(onChange).toHaveBeenCalledTimes(2);
});

test("cancel keeps the value, and the same value asks nothing", () => {
	const onChange = mock();
	const { result } = renderHook(() =>
		useControlled<string, string>(undefined, "a", (next, details) => {
			onChange(next);
			details.cancel();
		}),
	);
	act(() => {
		expect(result.current[1]("b", "press")).toBe(false);
		expect(result.current[1]("a", "press")).toBe(true);
	});
	expect(result.current[0]).toBe("a");
	expect(onChange).toHaveBeenCalledTimes(1);
});
