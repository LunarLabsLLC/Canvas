import {
	Button,
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuLabel,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<DropdownMenu>
			<DropdownMenuTrigger render={<Button variant="secondary" />}>
				View
			</DropdownMenuTrigger>
			<DropdownMenuContent>
				<DropdownMenuGroup>
					<DropdownMenuLabel>Columns</DropdownMenuLabel>
					<DropdownMenuCheckboxItem value="owner" defaultChecked>
						Owner
					</DropdownMenuCheckboxItem>
					<DropdownMenuCheckboxItem value="updated">
						Updated
					</DropdownMenuCheckboxItem>
				</DropdownMenuGroup>
				<DropdownMenuSeparator />
				<DropdownMenuRadioGroup aria-label="Density" defaultValue="compact">
					<DropdownMenuRadioItem value="compact">Compact</DropdownMenuRadioItem>
					<DropdownMenuRadioItem value="relaxed">Relaxed</DropdownMenuRadioItem>
				</DropdownMenuRadioGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
