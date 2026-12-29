import * as Base from "@ui-sdk/react/password-input";
import { cx, type PartProps } from "../lib/props.js";

type RootOption =
	| "value"
	| "defaultValue"
	| "onValueChange"
	| "visible"
	| "defaultVisible"
	| "onVisibleChange"
	| "autoComplete"
	| "name"
	| "form"
	| "required"
	| "disabled"
	| "readOnly";

export type PasswordInputProps = Pick<
	PartProps<typeof Base.PasswordInput>,
	RootOption | "className"
> &
	Omit<PartProps<typeof Base.PasswordInputControl>, "className"> & {
		toggleLabel?: string;
	};

export function PasswordInput({
	value,
	defaultValue,
	onValueChange,
	visible,
	defaultVisible,
	onVisibleChange,
	autoComplete,
	name,
	form,
	required,
	disabled,
	readOnly,
	toggleLabel = "Show password",
	className,
	...props
}: PasswordInputProps) {
	return (
		<Base.PasswordInput
			value={value}
			defaultValue={defaultValue}
			onValueChange={onValueChange}
			visible={visible}
			defaultVisible={defaultVisible}
			onVisibleChange={onVisibleChange}
			autoComplete={autoComplete}
			name={name}
			form={form}
			required={required}
			disabled={disabled}
			readOnly={readOnly}
			className={cx("cv-affix", className)}
		>
			<Base.PasswordInputControl className="cv-input" {...props} />
			<Base.PasswordInputToggle
				aria-label={toggleLabel}
				className="cv-button cv-button--ghost cv-button--icon"
			>
				<span className="cv-glyph cv-glyph--show" aria-hidden="true" />
			</Base.PasswordInputToggle>
		</Base.PasswordInput>
	);
}
