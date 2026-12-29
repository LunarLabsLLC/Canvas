import {
	ColorPicker,
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@lunarlabs/canvas-ui";

export function ColorField({
	label,
	value,
	onChange,
}: {
	label: string;
	value: string;
	onChange: (value: string) => void;
}) {
	return (
		<Popover>
			<PopoverTrigger className="theme-color" aria-label={`${label} ${value}`}>
				<span style={{ backgroundColor: value }} />
				<code>{value}</code>
			</PopoverTrigger>
			<PopoverContent aria-label={label} align="start">
				<ColorPicker
					aria-label={label}
					alpha={false}
					value={value}
					onValueChange={onChange}
				/>
			</PopoverContent>
		</Popover>
	);
}
