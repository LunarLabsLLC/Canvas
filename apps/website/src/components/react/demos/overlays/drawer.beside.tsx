import {
	Button,
	Drawer,
	DrawerBody,
	DrawerClose,
	DrawerContent,
	DrawerHeader,
	DrawerTitle,
	DrawerTrigger,
} from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Drawer modal={false}>
			<DrawerTrigger render={<Button variant="secondary" />}>
				Notes
			</DrawerTrigger>
			<DrawerContent side="end">
				<DrawerHeader>
					<DrawerTitle>Notes</DrawerTitle>
					<DrawerClose render={<Button variant="ghost" />}>Close</DrawerClose>
				</DrawerHeader>
				<DrawerBody>The page stays usable while this is open.</DrawerBody>
			</DrawerContent>
		</Drawer>
	);
}
