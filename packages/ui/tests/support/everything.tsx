import {
	AlertDialog,
	AlertDialogContent,
	AlertDialogTitle,
	AlertDialogTrigger,
	Avatar,
	Badge,
	BarChart,
	Breadcrumb,
	Breadcrumbs,
	Button,
	Calendar,
	Checkbox,
	CodeBlock,
	ColorPicker,
	Combobox,
	CommandPalette,
	CommandPaletteContent,
	CommandPaletteTrigger,
	Container,
	ContextMenu,
	ContextMenuContent,
	ContextMenuItem,
	ContextMenuTrigger,
	DataGrid,
	DatePicker,
	DateRangePicker,
	Dialog,
	DialogContent,
	DialogTitle,
	DialogTrigger,
	Divider,
	Drawer,
	DrawerContent,
	DrawerTitle,
	DrawerTrigger,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
	Field,
	FieldDescription,
	FieldLabel,
	FileUpload,
	Grid,
	Heading,
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
	IconButton,
	Inline,
	Input,
	Kbd,
	Link,
	MultiSelect,
	NavigationMenu,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuPanel,
	NavigationMenuTrigger,
	OTPInput,
	Pagination,
	PasswordInput,
	Popover,
	PopoverContent,
	PopoverTitle,
	PopoverTrigger,
	Progress,
	Radio,
	RadioGroup,
	SearchInput,
	Select,
	Sidebar,
	SidebarItem,
	SidebarProvider,
	SidebarSection,
	SidebarTrigger,
	Skeleton,
	Slider,
	Sparkline,
	Spinner,
	Stack,
	StatusStrip,
	Stepper,
	Surface,
	Switch,
	Table,
	Tabs,
	TabsList,
	TabsPanel,
	TabsTab,
	TagsInput,
	Text,
	Textarea,
	Timeline,
	TimePicker,
	Toaster,
	Tooltip,
	TreeView,
	TrendChart,
} from "../../src/index";

export const Everything = () => (
	<Container>
		<Stack>
			<Heading>Projects</Heading>
			<Surface elevated padding={3} render={<section aria-label="Status" />}>
				<Text>Ready</Text>
			</Surface>
			<Inline>
				<Button loading>Publish</Button>
				<Tooltip content="Add a file">
					<IconButton aria-label="Add">+</IconButton>
				</Tooltip>
				<Link href="/docs">Docs</Link>
				<Badge>Draft</Badge>
				<Avatar name="Noor Haddad" src="/noor.png" />
				<Kbd>K</Kbd>
				<Spinner />
				<Skeleton />
			</Inline>
			<Divider />
			<Progress aria-label="Upload" value={40} />
			<Progress aria-label="Build" variant="circular" />
			<Grid columns={2}>
				<Field>
					<FieldLabel>Name</FieldLabel>
					<Input defaultValue="lagoon" />
					<FieldDescription>Lowercase.</FieldDescription>
				</Field>
				<Textarea aria-label="Notes" />
				<PasswordInput aria-label="Password" />
				<SearchInput aria-label="Member" />
				<Select aria-label="Region" items={["Frankfurt", "London"]} />
				<Calendar aria-label="Due date" defaultValue="2026-12-29" />
				<Calendar aria-label="Start date" />
				<DatePicker aria-label="Renewal" defaultValue="2026-12-29" />
				<DateRangePicker aria-label="Stay" />
				<TimePicker aria-label="Start" defaultValue="14:30" />
				<ColorPicker aria-label="Brand" defaultValue="#0f766e" />
				<FileUpload aria-label="Attachments" />
				<Combobox aria-label="Zone" items={["a", "b"]} defaultValue="a" />
				<MultiSelect
					aria-label="Replicas"
					items={["Frankfurt", "London"]}
					defaultValue={["London"]}
				/>
				<TagsInput aria-label="Hosts" defaultValue={["app.lagoon.dev"]} />
				<OTPInput aria-label="Code" defaultValue="48" />
				<Slider aria-label="Opacity" defaultValue={40} showValue />
				<Checkbox defaultChecked="indeterminate">All regions</Checkbox>
				<Switch defaultChecked>Deploys</Switch>
				<RadioGroup aria-label="Digest" defaultValue="daily">
					<Radio value="daily">Daily</Radio>
				</RadioGroup>
			</Grid>
			<Dialog>
				<DialogTrigger render={<Button />}>Rename</DialogTrigger>
				<DialogContent>
					<DialogTitle>Rename project</DialogTitle>
				</DialogContent>
			</Dialog>
			<AlertDialog>
				<AlertDialogTrigger render={<Button />}>Delete</AlertDialogTrigger>
				<AlertDialogContent>
					<AlertDialogTitle>Delete project?</AlertDialogTitle>
				</AlertDialogContent>
			</AlertDialog>
			<Popover>
				<PopoverTrigger render={<Button />}>Share</PopoverTrigger>
				<PopoverContent>
					<PopoverTitle>Share preview</PopoverTitle>
				</PopoverContent>
			</Popover>
			<Drawer>
				<DrawerTrigger render={<Button />}>Filters</DrawerTrigger>
				<DrawerContent>
					<DrawerTitle>Filters</DrawerTitle>
				</DrawerContent>
			</Drawer>
			<DropdownMenu>
				<DropdownMenuTrigger render={<Button />}>Options</DropdownMenuTrigger>
				<DropdownMenuContent>
					<DropdownMenuItem>Open</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>
			<CommandPalette>
				<CommandPaletteTrigger render={<Button />}>
					Commands
				</CommandPaletteTrigger>
				<CommandPaletteContent items={[{ id: "open", label: "Open" }]} />
			</CommandPalette>
			<ContextMenu>
				<ContextMenuTrigger>worker.ts</ContextMenuTrigger>
				<ContextMenuContent aria-label="worker.ts">
					<ContextMenuItem>Open</ContextMenuItem>
				</ContextMenuContent>
			</ContextMenu>
			<Breadcrumbs>
				<Breadcrumb href="/">Projects</Breadcrumb>
				<Breadcrumb current>Settings</Breadcrumb>
			</Breadcrumbs>
			<Tabs defaultValue="overview">
				<TabsList aria-label="Project">
					<TabsTab value="overview">Overview</TabsTab>
				</TabsList>
				<TabsPanel value="overview">Three regions</TabsPanel>
			</Tabs>
			<HoverCard>
				<HoverCardTrigger href="#lagoon">lagoon-web</HoverCardTrigger>
				<HoverCardContent>Deployed</HoverCardContent>
			</HoverCard>
			<NavigationMenu>
				<NavigationMenuItem>
					<NavigationMenuTrigger>Platform</NavigationMenuTrigger>
					<NavigationMenuPanel>
						<NavigationMenuLink href="#logs">Logs</NavigationMenuLink>
					</NavigationMenuPanel>
				</NavigationMenuItem>
			</NavigationMenu>
			<SidebarProvider>
				<SidebarTrigger />
				<Sidebar>
					<ul>
						<SidebarItem href="#logs">Logs</SidebarItem>
						<SidebarSection label="Settings">
							<SidebarItem href="#keys">Keys</SidebarItem>
						</SidebarSection>
					</ul>
				</Sidebar>
			</SidebarProvider>
			<Pagination pageCount={3} />
			<Stepper steps={[{ label: "Account" }, { label: "Review" }]} />
			<DataGrid
				aria-label="Nodes"
				columns={[
					{ id: "name", header: "Node", sortable: true, filterable: true },
				]}
				rows={[{ name: "fra-2" }, { name: "iad-1" }]}
				getRowId={({ name }) => name}
				defaultSelection={new Set(["fra-2"])}
				selectable
				columnMenu
			/>
			<CodeBlock filename="index.ts" code="let a = 1" lineNumbers />
			<Timeline
				items={[
					{
						id: "live",
						time: "2026-12-29T23:30:00Z",
						title: "Live",
						status: "success",
					},
				]}
			/>
			<TrendChart
				title="Latency"
				categories={["09:00", "09:05", "09:10"]}
				series={[{ id: "p95", label: "p95", values: [18, null, 31] }]}
				limit={{ value: 40, label: "Target" }}
				area
			/>
			<BarChart
				title="Deployments"
				categories={["Mon", "Tue"]}
				series={[
					{ id: "live", label: "Live", values: [4, 7] },
					{ id: "failed", label: "Failed", values: [1, 0] },
				]}
			/>
			<Sparkline label="Requests" values={[4, 9, 7]} />
			<StatusStrip
				title="edge-router"
				items={[
					{ id: "1", label: "28 Dec", status: "success" },
					{ id: "2", label: "29 Dec", status: "error", detail: "12 min" },
				]}
			/>
			<TreeView
				aria-label="Files"
				items={[
					{ id: "src", label: "src", children: [{ id: "a", label: "a" }] },
				]}
				defaultExpanded={new Set(["src"])}
			/>
			<Table
				caption="Regions"
				columns={[{ id: "name", header: "Name", sortable: true }]}
				rows={[{ name: "Frankfurt" }]}
				getRowId={({ name }) => name}
				selectable
			/>
		</Stack>
		<Toaster />
	</Container>
);
