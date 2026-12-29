import ServiceMonitor from "@lunarlabs/canvas-blocks/application/service-monitor/index.tsx";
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
	Button,
	Checkbox,
	Field,
	FieldDescription,
	FieldError,
	FieldLabel,
	Input,
	Kbd,
	Link,
	Progress,
	Radio,
	RadioGroup,
	Select,
	Slider,
	Switch,
	Tabs,
	TabsList,
	TabsPanel,
	TabsTab,
} from "@lunarlabs/canvas-ui";

const members = [
	{ name: "Ada Lovelace", role: "Owner", state: "Active", tone: "success" },
	{ name: "Grace Hopper", role: "Editor", state: "Invited", tone: "info" },
	{ name: "Alan Turing", role: "Viewer", state: "Expiring", tone: "warning" },
	{ name: "Mary Jackson", role: "Viewer", state: "Blocked", tone: "error" },
] as const;

export function Settings() {
	return (
		<form onSubmit={(event) => event.preventDefault()}>
			<Field name="project">
				<FieldLabel>Project name</FieldLabel>
				<Input defaultValue="Harbour" autoComplete="off" />
				<FieldDescription>
					Shown in the sidebar and in <code>canvas.json</code>.
				</FieldDescription>
			</Field>
			<Field invalid>
				<FieldLabel>Domain</FieldLabel>
				<Input defaultValue="harbour" autoComplete="off" />
				<FieldError match>Add a domain ending, such as .com.</FieldError>
			</Field>
			<Field name="region">
				<FieldLabel>Region</FieldLabel>
				<Select
					items={["Frankfurt", "London", "Singapore"]}
					defaultValue="London"
				/>
			</Field>
			<RadioGroup
				aria-label="Visibility"
				defaultValue="team"
				orientation="horizontal"
			>
				<Radio value="private">Private</Radio>
				<Radio value="team">Team</Radio>
				<Radio value="public">Public</Radio>
			</RadioGroup>
			<Field>
				<FieldLabel>Log retention</FieldLabel>
				<Slider
					defaultValue={30}
					min={7}
					max={90}
					showValue
					format={(days) => `${days} days`}
				/>
			</Field>
			<Switch defaultChecked>Publish automatically</Switch>
			<Checkbox defaultChecked>Email me when a build fails</Checkbox>
			<div className="sample-row">
				<Button>Save changes</Button>
				<Button variant="secondary">Preview</Button>
				<Button variant="ghost">Cancel</Button>
				<Button disabled>Publish</Button>
			</div>
		</form>
	);
}

function Members() {
	return (
		<ul className="sample-members">
			{members.map(({ name, role, state, tone }) => (
				<li key={name}>
					<Avatar name={name} size="sm" />
					<span>
						{name}
						<small>{role}</small>
					</span>
					<Badge tone={tone}>{state}</Badge>
				</li>
			))}
		</ul>
	);
}

export default function Sample() {
	return (
		<>
			<div className="sample">
				<h1>Harbour</h1>
				<p>
					Changes go live after review. Press <Kbd>S</Kbd> to save or{" "}
					<Link href="#sample-usage">check your usage</Link>.
				</p>
				<Tabs defaultValue="settings">
					<TabsList aria-label="Project">
						<TabsTab value="settings">Settings</TabsTab>
						<TabsTab value="members">Members</TabsTab>
					</TabsList>
					<TabsPanel value="settings">
						<Settings />
					</TabsPanel>
					<TabsPanel value="members">
						<Members />
					</TabsPanel>
				</Tabs>
				<section id="sample-usage">
					<h2>Usage</h2>
					<Progress aria-label="Build minutes used" value={64} />
					<p>64 of 100 build minutes used this month.</p>
					<div className="sample-row">
						{members.map(({ tone, state }) => (
							<Badge key={tone} tone={tone}>
								{state}
							</Badge>
						))}
						<Badge>Draft</Badge>
					</div>
					<AlertDialog>
						<AlertDialogTrigger render={<Button variant="danger" />}>
							Delete project
						</AlertDialogTrigger>
						<AlertDialogContent>
							<AlertDialogTitle>Delete Harbour?</AlertDialogTitle>
							<AlertDialogDescription>
								Its pages and history are removed for everyone.
							</AlertDialogDescription>
							<AlertDialogActions>
								<AlertDialogClose render={<Button variant="secondary" />}>
									Keep project
								</AlertDialogClose>
								<AlertDialogClose render={<Button variant="danger" />}>
									Delete
								</AlertDialogClose>
							</AlertDialogActions>
						</AlertDialogContent>
					</AlertDialog>
				</section>
			</div>
			<ServiceMonitor />
		</>
	);
}
