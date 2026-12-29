import {
	Button,
	Dialog,
	DialogActions,
	DialogBody,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogTitle,
	DialogTrigger,
	Field,
	FieldLabel,
	Input,
} from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Dialog>
			<DialogTrigger render={<Button variant="secondary" />}>
				Rename project
			</DialogTrigger>
			<DialogContent>
				<DialogTitle>Rename project</DialogTitle>
				<DialogDescription>Everyone sees the new name.</DialogDescription>
				<DialogBody>
					<Field>
						<FieldLabel>Name</FieldLabel>
						<Input defaultValue="Marketing site" />
					</Field>
				</DialogBody>
				<DialogActions>
					<DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
					<DialogClose render={<Button />}>Save</DialogClose>
				</DialogActions>
			</DialogContent>
		</Dialog>
	);
}
