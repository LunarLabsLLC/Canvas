import {
	ContextMenu,
	ContextMenuCheckboxItem,
	ContextMenuContent,
	ContextMenuGroup,
	ContextMenuLabel,
	ContextMenuRadioGroup,
	ContextMenuRadioItem,
	ContextMenuSeparator,
	ContextMenuTrigger,
	Link,
} from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<ContextMenu>
			<ContextMenuTrigger>
				Right click or hold <Link href="#variants">Pages</Link>
			</ContextMenuTrigger>
			<ContextMenuContent aria-label="View options">
				<ContextMenuCheckboxItem value="archived" defaultChecked>
					Show archived
				</ContextMenuCheckboxItem>
				<ContextMenuSeparator />
				<ContextMenuGroup>
					<ContextMenuLabel>Sort by</ContextMenuLabel>
					<ContextMenuRadioGroup defaultValue="name">
						<ContextMenuRadioItem value="name">Name</ContextMenuRadioItem>
						<ContextMenuRadioItem value="updated">Updated</ContextMenuRadioItem>
					</ContextMenuRadioGroup>
				</ContextMenuGroup>
			</ContextMenuContent>
		</ContextMenu>
	);
}
