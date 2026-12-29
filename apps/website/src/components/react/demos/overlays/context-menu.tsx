import {
	ContextMenu,
	ContextMenuContent,
	ContextMenuItem,
	ContextMenuSeparator,
	ContextMenuSub,
	ContextMenuSubContent,
	ContextMenuSubTrigger,
	ContextMenuTrigger,
	Link,
} from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<ContextMenu>
			<ContextMenuTrigger>
				Right click or hold <Link href="#preview">Release notes</Link>
			</ContextMenuTrigger>
			<ContextMenuContent aria-label="Actions for Release notes">
				<ContextMenuItem shortcut="f2">Rename</ContextMenuItem>
				<ContextMenuSub>
					<ContextMenuSubTrigger>Move to</ContextMenuSubTrigger>
					<ContextMenuSubContent>
						<ContextMenuItem>Drafts</ContextMenuItem>
						<ContextMenuItem>Archive</ContextMenuItem>
					</ContextMenuSubContent>
				</ContextMenuSub>
				<ContextMenuSeparator />
				<ContextMenuItem destructive>Delete</ContextMenuItem>
			</ContextMenuContent>
		</ContextMenu>
	);
}
