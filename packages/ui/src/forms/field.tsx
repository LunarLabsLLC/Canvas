import * as Base from "@ui-sdk/react/field";
import { cx, type PartProps } from "../lib/props.js";

export type FieldProps = PartProps<typeof Base.Field>;
export type FieldLabelProps = PartProps<typeof Base.FieldLabel>;
export type FieldDescriptionProps = PartProps<typeof Base.FieldDescription>;
export type FieldErrorProps = PartProps<typeof Base.FieldError>;

export function Field({ className, ...props }: FieldProps) {
	return <Base.Field className={cx("cv-field", className)} {...props} />;
}

export function FieldLabel({ className, ...props }: FieldLabelProps) {
	return (
		<Base.FieldLabel className={cx("cv-field-label", className)} {...props} />
	);
}

export function FieldDescription({
	className,
	...props
}: FieldDescriptionProps) {
	return (
		<Base.FieldDescription
			className={cx("cv-field-description", className)}
			{...props}
		/>
	);
}

export function FieldError({ className, ...props }: FieldErrorProps) {
	return (
		<Base.FieldError className={cx("cv-field-error", className)} {...props} />
	);
}
