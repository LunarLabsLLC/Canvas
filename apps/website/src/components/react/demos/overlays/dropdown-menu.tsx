import {
	Button,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<DropdownMenu>
			<DropdownMenuTrigger render={<Button variant="secondary" />}>
				Page actions
			</DropdownMenuTrigger>
			<DropdownMenuContent>
				<DropdownMenuItem shortcut="mod+d">Duplicate</DropdownMenuItem>
				<DropdownMenuItem>Move to folder</DropdownMenuItem>
				<DropdownMenuItem disabled>Export</DropdownMenuItem>
				<DropdownMenuSeparator />
				<DropdownMenuItem destructive>Delete</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
