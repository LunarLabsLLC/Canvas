import {
	Button,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
	DropdownMenuTrigger,
} from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<DropdownMenu>
			<DropdownMenuTrigger render={<Button variant="secondary" />}>
				Deployment
			</DropdownMenuTrigger>
			<DropdownMenuContent>
				<DropdownMenuItem>View logs</DropdownMenuItem>
				<DropdownMenuSub>
					<DropdownMenuSubTrigger>Promote to</DropdownMenuSubTrigger>
					<DropdownMenuSubContent>
						<DropdownMenuItem>Staging</DropdownMenuItem>
						<DropdownMenuItem>Production</DropdownMenuItem>
					</DropdownMenuSubContent>
				</DropdownMenuSub>
				<DropdownMenuSeparator />
				<DropdownMenuItem destructive>Roll back</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
