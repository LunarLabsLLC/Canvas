import {
	Button,
	Drawer,
	DrawerActions,
	DrawerBody,
	DrawerClose,
	DrawerContent,
	DrawerHandle,
	DrawerHeader,
	DrawerTitle,
	DrawerTrigger,
} from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Drawer snapPoints={[0.4, 0.8]}>
			<DrawerTrigger render={<Button variant="secondary" />}>
				Version history
			</DrawerTrigger>
			<DrawerContent side="bottom">
				<DrawerHandle />
				<DrawerHeader>
					<DrawerTitle>Version history</DrawerTitle>
				</DrawerHeader>
				<DrawerBody>
					Published on Monday. Two edits have been made since then.
				</DrawerBody>
				<DrawerActions>
					<DrawerClose render={<Button />}>Done</DrawerClose>
				</DrawerActions>
			</DrawerContent>
		</Drawer>
	);
}
