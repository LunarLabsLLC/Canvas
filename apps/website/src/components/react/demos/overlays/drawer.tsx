import {
	Button,
	Checkbox,
	Drawer,
	DrawerActions,
	DrawerBody,
	DrawerClose,
	DrawerContent,
	DrawerDescription,
	DrawerHeader,
	DrawerTitle,
	DrawerTrigger,
	Stack,
} from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Drawer>
			<DrawerTrigger render={<Button variant="secondary" />}>
				Filters
			</DrawerTrigger>
			<DrawerContent side="end">
				<DrawerHeader>
					<DrawerTitle>Filter pages</DrawerTitle>
					<DrawerDescription>Applies to every folder.</DrawerDescription>
				</DrawerHeader>
				<DrawerBody>
					<Stack gap={3}>
						<Checkbox defaultChecked>Published</Checkbox>
						<Checkbox>Drafts</Checkbox>
					</Stack>
				</DrawerBody>
				<DrawerActions>
					<DrawerClose render={<Button />}>Show pages</DrawerClose>
				</DrawerActions>
			</DrawerContent>
		</Drawer>
	);
}
