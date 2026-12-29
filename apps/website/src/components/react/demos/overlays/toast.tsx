import { Button, Toaster, toast } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<>
			<Button
				variant="secondary"
				onClick={() =>
					toast({
						title: "Page archived",
						description: "You can restore it for 30 days.",
						action: { label: "Undo" },
					})
				}
			>
				Archive page
			</Button>
			<Toaster />
		</>
	);
}
