import {
	type AriaAttributes,
	createContext,
	type RefObject,
	use,
	useId,
} from "react";
import { joinIds, type Parts, usePart } from "../id/parts.js";

export interface FieldState extends Parts {
	name?: string;
	controlId: string;
	owner: RefObject<string | undefined>;
	disabled: boolean;
	invalid: boolean;
	problem: HTMLInputElement | undefined;
	report(control: HTMLInputElement | undefined): void;
}

export const FieldScope = createContext<FieldState | null>(null);

interface ControlProps {
	id?: string;
	name?: string;
	disabled?: boolean;
	"aria-invalid"?: AriaAttributes["aria-invalid"];
	"aria-describedby"?: string;
}

export function useFieldControl(props: ControlProps, labelled = false) {
	const field = use(FieldScope);
	const unique = useId();
	const claims = field && !labelled && !props.id;
	if (claims) field.owner.current ??= unique;
	const own =
		claims && field.owner.current === unique ? field.controlId : props.id;
	const id = usePart(field, "control", own, !labelled);
	return {
		id: field && !labelled ? id : props.id,
		name: props.name ?? field?.name,
		disabled: props.disabled || field?.disabled || undefined,
		"aria-invalid": props["aria-invalid"] ?? (field?.invalid || undefined),
		"aria-describedby": joinIds(
			props["aria-describedby"],
			field?.ids("description", "error"),
		),
	};
}

export function useFieldGroup(props: {
	"aria-label"?: string;
	"aria-labelledby"?: string;
}) {
	const field = use(FieldScope);
	return (
		props["aria-labelledby"] ??
		(props["aria-label"] ? undefined : field?.ids("label"))
	);
}
