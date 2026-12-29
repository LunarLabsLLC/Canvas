import {
	Button,
	Inline,
	Popover,
	PopoverContent,
	PopoverTitle,
	PopoverTrigger,
} from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Inline>
			{(["top", "right", "bottom"] as const).map((side) => (
				<Popover key={side}>
					<PopoverTrigger render={<Button variant="secondary" />}>
						{side}
					</PopoverTrigger>
					<PopoverContent side={side}>
						<PopoverTitle>Opens on the {side}</PopoverTitle>
					</PopoverContent>
				</Popover>
			))}
		</Inline>
	);
}
