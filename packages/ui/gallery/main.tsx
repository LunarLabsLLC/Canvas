import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import {
	AlertDialog,
	AlertDialogActions,
	AlertDialogClose,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogTitle,
	AlertDialogTrigger,
	Avatar,
	Badge,
	Breadcrumb,
	Breadcrumbs,
	Button,
	Checkbox,
	Container,
	Dialog,
	DialogActions,
	DialogBody,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogTitle,
	DialogTrigger,
	Divider,
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuSeparator,
	DropdownMenuSub,
	DropdownMenuSubContent,
	DropdownMenuSubTrigger,
	DropdownMenuTrigger,
	Field,
	FieldDescription,
	FieldError,
	FieldLabel,
	Grid,
	Heading,
	IconButton,
	Inline,
	Input,
	Kbd,
	Link,
	OTPInput,
	Pagination,
	PasswordInput,
	Popover,
	PopoverContent,
	PopoverDescription,
	PopoverTitle,
	PopoverTrigger,
	Progress,
	Radio,
	RadioGroup,
	SearchInput,
	Select,
	Skeleton,
	Slider,
	Spinner,
	Stack,
	Surface,
	Switch,
	Tabs,
	TabsList,
	TabsPanel,
	TabsTab,
	Text,
	Textarea,
	Toaster,
	Tooltip,
	toast,
} from "../src/index.js";
import { Section } from "./section.js";
import { Charts } from "./sections/charts.js";
import { Colour } from "./sections/colour.js";
import { Commands } from "./sections/command-palette.js";
import { Files } from "./sections/context-menu.js";
import { DataSection } from "./sections/data.js";
import { Dates } from "./sections/dates.js";
import { Drawers } from "./sections/drawer.js";
import { Mention } from "./sections/hover-card.js";
import { SiteNavigation } from "./sections/navigation-menu.js";
import { Search } from "./sections/search.js";
import { AppSidebar } from "./sections/sidebar.js";
import { Steppers } from "./sections/stepper.js";
import { Uploads } from "./sections/uploads.js";

const portrait = `data:image/svg+xml,${encodeURIComponent(
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" fill="#c8ddd6"/><circle cx="24" cy="19" r="9" fill="#4b6b64"/><path d="M6 48a18 18 0 0 1 36 0Z" fill="#4b6b64"/></svg>',
)}`;

const Plus = () => (
	<svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
		<path d="M8 3.5v9M3.5 8h9" stroke="currentColor" strokeWidth="1.5" />
	</svg>
);

const regions = [
	{
		type: "group" as const,
		label: "Europe",
		items: [
			{ value: "fra", label: "Frankfurt" },
			{ value: "lon", label: "London" },
		],
	},
	{
		type: "group" as const,
		label: "Americas",
		items: [
			{ value: "iad", label: "Washington, D.C." },
			{ value: "gru", label: "São Paulo", disabled: true },
		],
	},
];

function Gallery() {
	const [dark, setDark] = useState(
		() => matchMedia("(prefers-color-scheme: dark)").matches,
	);
	const [page, setPage] = useState(5);
	return (
		<Container render={<main />}>
			<header className="gallery-header">
				<Stack gap={1}>
					<Heading level={1} size="3xl">
						Canvas UI
					</Heading>
					<Text size="sm" tone="secondary">
						Every component, in every state.
					</Text>
				</Stack>
				<Switch
					checked={dark}
					onCheckedChange={(checked) => {
						setDark(checked);
						document.documentElement.dataset.theme = checked ? "dark" : "light";
					}}
				>
					Dark theme
				</Switch>
			</header>

			<Section name="Buttons">
				<Stack>
					<Inline>
						<Button>Publish</Button>
						<Button variant="secondary">Preview</Button>
						<Button variant="ghost">Discard</Button>
						<Button variant="danger">Delete</Button>
						<Button variant="secondary">
							<Plus />
							New file
						</Button>
					</Inline>
					<Inline>
						<Button size="sm">Small</Button>
						<Button>Medium</Button>
						<Button size="lg">Large</Button>
						<Button loading>Saving changes</Button>
						<Button variant="secondary" loading>
							Loading
						</Button>
						<Button disabled>Disabled</Button>
						<Button variant="secondary" disabled>
							Disabled
						</Button>
					</Inline>
					<Inline>
						<IconButton aria-label="Add">
							<Plus />
						</IconButton>
						<IconButton aria-label="Add" variant="secondary">
							<Plus />
						</IconButton>
						<IconButton aria-label="Add" variant="primary">
							<Plus />
						</IconButton>
						<IconButton aria-label="Adding" variant="secondary" loading>
							<Plus />
						</IconButton>
						<Button render={<a href="#forms" />} variant="secondary">
							Link as button
						</Button>
						<Link className="cv-text--sm" href="#forms">
							Read the guide
						</Link>
					</Inline>
				</Stack>
			</Section>

			<Section name="Status">
				<Stack>
					<Inline>
						<Badge>Draft</Badge>
						<Badge tone="success">Live</Badge>
						<Badge tone="warning">Expiring</Badge>
						<Badge tone="error">Failed</Badge>
						<Badge tone="info">Preview</Badge>
					</Inline>
					<Inline gap={4}>
						<Avatar name="Noor Haddad" size="sm" />
						<Avatar name="Noor Haddad" />
						<Avatar name="Mika Sato" src={portrait} />
						<Avatar name="Ana Lucía Prieto" size="lg" />
						<Avatar name="Mika Sato" src={portrait} size="lg" />
						<Divider orientation="vertical" />
						<Spinner />
						<Progress variant="circular" value={68} aria-label="Upload" />
						<Progress variant="circular" aria-label="Processing" />
						<Inline gap={1}>
							<Kbd>⌘</Kbd>
							<Kbd>K</Kbd>
						</Inline>
					</Inline>
					<Stack gap={3}>
						<Progress value={42} aria-label="Import" />
						<Progress aria-label="Indexing" />
					</Stack>
					<Inline gap={3} wrap={false}>
						<Skeleton style={{ inlineSize: 32, blockSize: 32, flex: "none" }} />
						<Stack gap={2} style={{ flex: 1 }}>
							<Skeleton style={{ inlineSize: "60%" }} />
							<Skeleton style={{ inlineSize: "85%" }} />
						</Stack>
					</Inline>
				</Stack>
			</Section>

			<Section name="Type">
				<Stack gap={3}>
					<Heading level={3} size="4xl">
						Draw the whole thing
					</Heading>
					<Heading level={3} size="2xl">
						Components that agree with each other
					</Heading>
					<Heading level={3} size="lg">
						Region settings
					</Heading>
					<Divider />
					<Text>
						Tokens set the size, weight and colour, so text stays readable in
						every theme.
					</Text>
					<Text size="sm" tone="secondary">
						Secondary text explains. <Link href="#type">Links</Link> stand out
						inside it.
					</Text>
					<Text size="xs" tone="tertiary" numeric>
						Updated 12:04:36
					</Text>
				</Stack>
			</Section>

			<Section name="Grid">
				<Grid columns={3} gap={3}>
					{["Regions", "Members", "Tokens", "Webhooks"].map((name) => (
						<Surface key={name}>
							<Text size="sm" weight="semibold">
								{name}
							</Text>
						</Surface>
					))}
				</Grid>
			</Section>

			<Section name="Forms">
				<Grid columns={2} gap={6}>
					<Field>
						<FieldLabel>Project name</FieldLabel>
						<Input required placeholder="lagoon-web" />
						<FieldDescription>
							Lowercase letters, numbers and dashes.
						</FieldDescription>
					</Field>
					<Field invalid>
						<FieldLabel>Domain</FieldLabel>
						<Input defaultValue="canvas,dev" />
						<FieldError>Use a dot between the name and the ending.</FieldError>
					</Field>
					<Field>
						<FieldLabel>Password</FieldLabel>
						<PasswordInput
							defaultValue="correct horse"
							autoComplete="current-password"
						/>
					</Field>
					<Field>
						<FieldLabel>Find a member</FieldLabel>
						<SearchInput defaultValue="Noor" />
					</Field>
					<Field>
						<FieldLabel>Region</FieldLabel>
						<Select items={regions} defaultValue="fra" />
					</Field>
					<Field>
						<FieldLabel>Role</FieldLabel>
						<Select
							items={["Viewer", "Editor", "Owner"]}
							placeholder="Choose a role"
						/>
					</Field>
					<Field>
						<FieldLabel>Release notes</FieldLabel>
						<Textarea placeholder="What changed?" />
					</Field>
					<Field>
						<FieldLabel>Commit message</FieldLabel>
						<Textarea
							autoResize
							rows={1}
							defaultValue={
								"Move traffic to Frankfurt\n\nLondon stays warm for a day."
							}
						/>
					</Field>
					<Field disabled>
						<FieldLabel>Billing email</FieldLabel>
						<Input defaultValue="billing@example.com" />
						<FieldDescription>Only owners can change this.</FieldDescription>
					</Field>
				</Grid>
			</Section>

			<Section name="Choices">
				<Grid columns={3} gap={6}>
					<Stack gap={2}>
						<Checkbox defaultChecked>Email me about failures</Checkbox>
						<Checkbox defaultChecked="indeterminate">All regions</Checkbox>
						<Checkbox>Share usage data</Checkbox>
						<Checkbox disabled defaultChecked>
							Required by your plan
						</Checkbox>
						<Checkbox disabled>Unavailable</Checkbox>
					</Stack>
					<Field>
						<FieldLabel>Digest</FieldLabel>
						<RadioGroup defaultValue="daily">
							<Radio value="instant">Right away</Radio>
							<Radio value="daily">Every morning</Radio>
							<Radio value="weekly">On Mondays</Radio>
							<Radio value="never" disabled>
								Never
							</Radio>
						</RadioGroup>
					</Field>
					<Stack gap={2}>
						<Switch defaultChecked>Automatic deploys</Switch>
						<Switch>Maintenance mode</Switch>
						<Switch disabled defaultChecked>
							Managed by owner
						</Switch>
						<Switch disabled>Unavailable</Switch>
					</Stack>
				</Grid>
			</Section>

			<Section name="Values">
				<Grid columns={2} gap={6}>
					<Field>
						<FieldLabel>Opacity</FieldLabel>
						<Slider defaultValue={64} showValue />
					</Field>
					<Field>
						<FieldLabel>Price range</FieldLabel>
						<Slider
							defaultValue={[20, 80]}
							thumbLabels={["Lowest price", "Highest price"]}
							format={{
								style: "currency",
								currency: "EUR",
								maximumFractionDigits: 0,
							}}
							showValue
						/>
					</Field>
					<Field>
						<FieldLabel>Verification code</FieldLabel>
						<OTPInput defaultValue="482" />
					</Field>
					<Field disabled>
						<FieldLabel>Reserved capacity</FieldLabel>
						<Slider defaultValue={30} />
					</Field>
					<Inline gap={6}>
						<Slider
							orientation="vertical"
							aria-label="Input gain"
							defaultValue={70}
							showValue
						/>
						<Slider
							orientation="vertical"
							aria-label="Temperature limits"
							thumbLabels={["Lowest temperature", "Highest temperature"]}
							defaultValue={[35, 80]}
							showValue
						/>
						<Slider
							orientation="vertical"
							aria-label="Reserved gain"
							defaultValue={40}
							disabled
						/>
					</Inline>
				</Grid>
			</Section>

			<Section name="Search">
				<Search />
			</Section>

			<Section name="Dates">
				<Dates />
			</Section>

			<Section name="Colour">
				<Colour />
			</Section>

			<Section name="Uploads">
				<Uploads />
			</Section>

			<Section name="Overlays">
				<Inline>
					<Dialog>
						<DialogTrigger render={<Button variant="secondary" />}>
							Rename project
						</DialogTrigger>
						<DialogContent>
							<DialogTitle>Rename project</DialogTitle>
							<DialogDescription>
								Links to the old name keep working for 30 days.
							</DialogDescription>
							<DialogBody>
								<Field>
									<FieldLabel>New name</FieldLabel>
									<Input defaultValue="lagoon-web" />
								</Field>
							</DialogBody>
							<DialogActions>
								<DialogClose render={<Button variant="secondary" />}>
									Cancel
								</DialogClose>
								<DialogClose render={<Button />}>Rename</DialogClose>
							</DialogActions>
						</DialogContent>
					</Dialog>

					<AlertDialog>
						<AlertDialogTrigger render={<Button variant="danger" />}>
							Delete project
						</AlertDialogTrigger>
						<AlertDialogContent>
							<AlertDialogTitle>Delete lagoon-web?</AlertDialogTitle>
							<AlertDialogDescription>
								This removes 3 deployments. You cannot undo it.
							</AlertDialogDescription>
							<AlertDialogActions>
								<AlertDialogClose render={<Button variant="secondary" />}>
									Keep project
								</AlertDialogClose>
								<AlertDialogClose
									value="confirm"
									render={<Button variant="danger" />}
								>
									Delete project
								</AlertDialogClose>
							</AlertDialogActions>
						</AlertDialogContent>
					</AlertDialog>

					<Popover>
						<PopoverTrigger render={<Button variant="secondary" />}>
							Share
						</PopoverTrigger>
						<PopoverContent>
							<Stack gap={3}>
								<div>
									<PopoverTitle>Share preview</PopoverTitle>
									<PopoverDescription>
										Anyone with the link can view it.
									</PopoverDescription>
								</div>
								<Input
									aria-label="Preview link"
									readOnly
									defaultValue="canvas.example/p/8f2c"
								/>
							</Stack>
						</PopoverContent>
					</Popover>

					<DropdownMenu>
						<DropdownMenuTrigger render={<Button variant="secondary" />}>
							Options
						</DropdownMenuTrigger>
						<DropdownMenuContent align="start">
							<DropdownMenuItem value="open" shortcut="mod+o">
								Open
							</DropdownMenuItem>
							<DropdownMenuItem value="duplicate" shortcut="mod+d">
								Duplicate
							</DropdownMenuItem>
							<DropdownMenuSub>
								<DropdownMenuSubTrigger>Move to</DropdownMenuSubTrigger>
								<DropdownMenuSubContent>
									<DropdownMenuItem value="platform">Platform</DropdownMenuItem>
									<DropdownMenuItem value="growth">Growth</DropdownMenuItem>
								</DropdownMenuSubContent>
							</DropdownMenuSub>
							<DropdownMenuItem value="export" disabled>
								Export
							</DropdownMenuItem>
							<DropdownMenuSeparator />
							<DropdownMenuCheckboxItem value="pinned" defaultChecked>
								Pinned
							</DropdownMenuCheckboxItem>
							<DropdownMenuSeparator />
							<DropdownMenuGroup>
								<DropdownMenuLabel>Sort by</DropdownMenuLabel>
								<DropdownMenuRadioGroup defaultValue="name">
									<DropdownMenuRadioItem value="name">
										Name
									</DropdownMenuRadioItem>
									<DropdownMenuRadioItem value="date">
										Last edited
									</DropdownMenuRadioItem>
								</DropdownMenuRadioGroup>
							</DropdownMenuGroup>
							<DropdownMenuSeparator />
							<DropdownMenuItem value="delete" destructive>
								Delete
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>

					<Tooltip content="Add a file">
						<IconButton aria-label="Add a file" variant="secondary">
							<Plus />
						</IconButton>
					</Tooltip>

					<Button
						variant="secondary"
						onClick={() =>
							toast.success("Deployed to production", {
								description: "lagoon-web is live in Frankfurt.",
								action: { label: "View", onAction: () => {} },
							})
						}
					>
						Deploy
					</Button>
					<Button
						variant="secondary"
						onClick={() =>
							toast.error("Build failed", {
								description: "Add a build command, then deploy again.",
							})
						}
					>
						Break the build
					</Button>
				</Inline>
			</Section>

			<Section name="Command palette">
				<Commands />
			</Section>

			<Section name="Context menu">
				<Files />
			</Section>

			<Section name="Drawer">
				<Drawers />
			</Section>

			<Section name="Hover card">
				<Mention />
			</Section>

			<Section name="Navigation menu">
				<SiteNavigation />
			</Section>

			<Section name="Sidebar">
				<AppSidebar />
			</Section>

			<Section name="Stepper">
				<Steppers />
			</Section>

			<Section name="Navigation">
				<Stack gap={6}>
					<Breadcrumbs>
						<Breadcrumb href="#navigation">Projects</Breadcrumb>
						<Breadcrumb href="#navigation">lagoon-web</Breadcrumb>
						<Breadcrumb current>Settings</Breadcrumb>
					</Breadcrumbs>
					<Tabs defaultValue="overview">
						<TabsList aria-label="Project">
							<TabsTab value="overview">Overview</TabsTab>
							<TabsTab value="deployments">Deployments</TabsTab>
							<TabsTab value="logs">Logs</TabsTab>
							<TabsTab value="billing" disabled>
								Billing
							</TabsTab>
						</TabsList>
						<TabsPanel value="overview">
							<Text size="sm">Three regions are serving traffic.</Text>
						</TabsPanel>
						<TabsPanel value="deployments">
							<Text size="sm">The last deployment took 41 seconds.</Text>
						</TabsPanel>
						<TabsPanel value="logs">
							<Text size="sm">No errors in the last hour.</Text>
						</TabsPanel>
					</Tabs>
					<Tabs defaultValue="general" orientation="vertical">
						<TabsList aria-label="Settings">
							<TabsTab value="general">General</TabsTab>
							<TabsTab value="members">Members</TabsTab>
							<TabsTab value="security">Security</TabsTab>
						</TabsList>
						<TabsPanel value="general">
							<Text size="sm">Name, region and visibility.</Text>
						</TabsPanel>
						<TabsPanel value="members">
							<Text size="sm">Four people can edit this project.</Text>
						</TabsPanel>
						<TabsPanel value="security">
							<Text size="sm">Two-factor sign-in is required.</Text>
						</TabsPanel>
					</Tabs>
					<Pagination page={page} onPageChange={setPage} pageCount={20} />
				</Stack>
			</Section>

			<Section name="Charts">
				<Charts />
			</Section>

			<DataSection />
			<Toaster />
		</Container>
	);
}

const root = document.getElementById("root");
if (root)
	createRoot(root).render(
		<StrictMode>
			<Gallery />
		</StrictMode>,
	);
