import {
	Button,
	Dialog,
	DialogActions,
	DialogClose,
	DialogContent,
	DialogTitle,
	DialogTrigger,
	Inline,
} from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Inline>
			{(["sm", "md", "lg"] as const).map((size) => (
				<Dialog key={size}>
					<DialogTrigger render={<Button variant="secondary" />}>
						Open {size}
					</DialogTrigger>
					<DialogContent size={size}>
						<DialogTitle>Size {size}</DialogTitle>
						<DialogActions>
							<DialogClose render={<Button />}>Done</DialogClose>
						</DialogActions>
					</DialogContent>
				</Dialog>
			))}
		</Inline>
	);
}
