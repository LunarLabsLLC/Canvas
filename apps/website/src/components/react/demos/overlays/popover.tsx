import {
	Button,
	Popover,
	PopoverClose,
	PopoverContent,
	PopoverDescription,
	PopoverTitle,
	PopoverTrigger,
} from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Popover>
			<PopoverTrigger render={<Button variant="secondary" />}>
				Share
			</PopoverTrigger>
			<PopoverContent>
				<PopoverTitle>Share this page</PopoverTitle>
				<PopoverDescription>
					Anyone with the link can view it.
				</PopoverDescription>
				<PopoverClose render={<Button size="sm" />}>Copy link</PopoverClose>
			</PopoverContent>
		</Popover>
	);
}
