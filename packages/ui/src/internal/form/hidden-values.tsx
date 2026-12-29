export const HiddenValues = ({
	name,
	form,
	disabled,
	values,
}: {
	name?: string;
	form?: string;
	disabled?: boolean;
	values: readonly string[];
}) =>
	name && !disabled
		? values.map((value) => (
				<input
					key={value}
					type="hidden"
					name={name}
					form={form}
					value={value}
				/>
			))
		: null;
