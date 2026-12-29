import {
	ContextMenu,
	ContextMenuCheckboxItem,
	ContextMenuContent,
	ContextMenuGroup,
	ContextMenuItem,
	ContextMenuLabel,
	ContextMenuRadioGroup,
	ContextMenuRadioItem,
	ContextMenuSeparator,
	ContextMenuSub,
	ContextMenuSubContent,
	ContextMenuSubTrigger,
	ContextMenuTrigger,
	Link,
	Text,
} from "../../src/index.js";

const files = [
	{ name: "worker.ts", size: "4.1 kB" },
	{ name: "schema.sql", size: "860 B" },
	{ name: "wrangler.jsonc", size: "1.2 kB" },
];

const FileMenu = ({ name }: { name: string }) => (
	<ContextMenuContent aria-label={`Actions for ${name}`}>
		<ContextMenuItem shortcut="mod+o">Open</ContextMenuItem>
		<ContextMenuItem shortcut="f2">Rename</ContextMenuItem>
		<ContextMenuSub>
			<ContextMenuSubTrigger>Move to</ContextMenuSubTrigger>
			<ContextMenuSubContent>
				<ContextMenuItem>src</ContextMenuItem>
				<ContextMenuItem>migrations</ContextMenuItem>
				<ContextMenuSub>
					<ContextMenuSubTrigger>Other branch</ContextMenuSubTrigger>
					<ContextMenuSubContent>
						<ContextMenuItem>main</ContextMenuItem>
						<ContextMenuItem>preview</ContextMenuItem>
					</ContextMenuSubContent>
				</ContextMenuSub>
			</ContextMenuSubContent>
		</ContextMenuSub>
		<ContextMenuItem disabled>Restore version</ContextMenuItem>
		<ContextMenuSeparator />
		<ContextMenuCheckboxItem value="hidden" defaultChecked>
			Show hidden files
		</ContextMenuCheckboxItem>
		<ContextMenuGroup>
			<ContextMenuLabel>Sort by</ContextMenuLabel>
			<ContextMenuRadioGroup defaultValue="name">
				<ContextMenuRadioItem value="name">Name</ContextMenuRadioItem>
				<ContextMenuRadioItem value="size">Size</ContextMenuRadioItem>
			</ContextMenuRadioGroup>
		</ContextMenuGroup>
		<ContextMenuSeparator />
		<ContextMenuItem destructive>Delete</ContextMenuItem>
	</ContextMenuContent>
);

export const Files = () => (
	<ul className="gallery-rows" aria-label="Files">
		{files.map(({ name, size }) => (
			<li key={name}>
				<ContextMenu>
					<ContextMenuTrigger className="gallery-row">
						<Link className="cv-text--sm" href="#context-menu">
							{name}
						</Link>
						<Text size="xs" tone="tertiary" numeric render={<span />}>
							{size}
						</Text>
					</ContextMenuTrigger>
					<FileMenu name={name} />
				</ContextMenu>
			</li>
		))}
	</ul>
);
