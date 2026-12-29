import { type ComponentProps, useRef } from "react";
import { visuallyHidden } from "../live/hidden.js";
import { useRevalidation } from "./events.js";

export function Validator({
	value,
	...props
}: Pick<
	ComponentProps<"input">,
	"autoComplete" | "form" | "onChange" | "onFocus" | "required"
> & { value: string }) {
	const input = useRef<HTMLInputElement>(null);
	useRevalidation(input, value);
	return (
		<input
			autoComplete="off"
			onChange={() => {}}
			{...props}
			ref={input}
			type="text"
			aria-hidden="true"
			tabIndex={-1}
			style={visuallyHidden}
			value={value}
		/>
	);
}
