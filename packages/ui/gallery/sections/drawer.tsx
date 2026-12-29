import type { ReactNode } from "react";
import {
	Button,
	Checkbox,
	Drawer,
	DrawerActions,
	DrawerBody,
	DrawerClose,
	DrawerContent,
	type DrawerContentProps,
	DrawerDescription,
	DrawerHandle,
	DrawerHeader,
	type DrawerProps,
	DrawerTitle,
	DrawerTrigger,
	IconButton,
	Inline,
	Input,
	Slider,
	Stack,
	Text,
} from "../../src/index.js";

interface ExampleProps extends DrawerProps {
	label: string;
	side: DrawerContentProps["side"];
	title: string;
	description?: string;
	action: string;
}

function Example({
	label,
	side,
	title,
	description,
	action,
	children,
	...props
}: ExampleProps & { children: ReactNode }) {
	return (
		<Drawer {...props}>
			<DrawerTrigger render={<Button variant="secondary" />}>
				{label}
			</DrawerTrigger>
			<DrawerContent side={side}>
				{side === "bottom" && <DrawerHandle />}
				<DrawerHeader>
					<DrawerTitle>{title}</DrawerTitle>
					{description && <DrawerDescription>{description}</DrawerDescription>}
					<DrawerClose
						render={
							<IconButton variant="ghost" aria-label="Close">
								<span className="cv-glyph cv-glyph--close" />
							</IconButton>
						}
					/>
				</DrawerHeader>
				<DrawerBody>{children}</DrawerBody>
				<DrawerActions>
					<DrawerClose render={<Button />}>{action}</DrawerClose>
				</DrawerActions>
			</DrawerContent>
		</Drawer>
	);
}

const requests = Array.from({ length: 24 }, (_, index) => ({
	id: index,
	path: ["/", "/pricing", "/api/regions", "/docs/cli"][index % 4],
	took: `${18 + ((index * 37) % 90)} ms`,
}));

export function Drawers() {
	return (
		<Inline>
			<Example
				label="Filters"
				side="end"
				title="Filter deployments"
				description="Applies to every environment."
				action="Show deployments"
			>
				<Stack gap={4}>
					<Input aria-label="Branch" placeholder="Branch" />
					<Checkbox defaultChecked>Production</Checkbox>
					<Checkbox>Preview</Checkbox>
					<Slider aria-label="Longest build" defaultValue={[40]} />
				</Stack>
			</Example>
			<Example
				label="Project"
				side="start"
				title="lagoon-web"
				action="Done"
				modal={false}
			>
				<Text size="sm">
					This drawer leaves the page usable. Keep working beside it.
				</Text>
			</Example>
			<Example label="Notice" side="top" title="Maintenance" action="Got it">
				<Text size="sm">Builds pause on Sunday from 02:00 to 03:00 UTC.</Text>
			</Example>
			<Example
				label="Invite"
				side="bottom"
				title="Invite someone"
				action="Done"
			>
				<Input aria-label="Email" placeholder="Email" />
			</Example>
			<Example
				label="Requests"
				side="bottom"
				title="Requests"
				description="Newest first."
				action="Done"
				snapPoints={[0.45, 0.9]}
			>
				<div className="gallery-rows">
					{requests.map(({ id, path, took }) => (
						<div key={id} className="gallery-row">
							<span>{path}</span>
							<span>{took}</span>
						</div>
					))}
				</div>
			</Example>
		</Inline>
	);
}
