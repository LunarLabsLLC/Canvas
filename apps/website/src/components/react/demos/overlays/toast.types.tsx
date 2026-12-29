import { Button, createToaster, Inline, Toaster } from "@lunarlabs/canvas-ui";

const notify = createToaster();

export default function Demo() {
	return (
		<Inline>
			<Button variant="secondary" onClick={() => notify.success("Saved")}>
				Success
			</Button>
			<Button variant="secondary" onClick={() => notify.info("Sync started")}>
				Info
			</Button>
			<Button
				variant="secondary"
				onClick={() => notify.warning("Storage almost full")}
			>
				Warning
			</Button>
			<Button variant="secondary" onClick={() => notify.error("Upload failed")}>
				Error
			</Button>
			<Toaster toaster={notify} shortcut={null} />
		</Inline>
	);
}
