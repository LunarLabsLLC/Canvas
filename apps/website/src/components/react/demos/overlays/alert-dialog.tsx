import {
	AlertDialog,
	AlertDialogActions,
	AlertDialogClose,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogTitle,
	AlertDialogTrigger,
	Button,
} from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<AlertDialog>
			<AlertDialogTrigger className="cv-button cv-button--danger">
				Delete project
			</AlertDialogTrigger>
			<AlertDialogContent>
				<AlertDialogTitle>Delete this project?</AlertDialogTitle>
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
	);
}
