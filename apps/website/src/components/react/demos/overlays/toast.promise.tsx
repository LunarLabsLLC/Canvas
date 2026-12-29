import { Button, createToaster, Toaster } from "@lunarlabs/canvas-ui";

const notify = createToaster();
const publish = () => new Promise((resolve) => setTimeout(resolve, 2000));

export default function Demo() {
	return (
		<>
			<Button
				variant="secondary"
				onClick={() =>
					notify.promise(publish, {
						loading: "Publishing",
						success: "Published",
						error: "Could not publish",
					})
				}
			>
				Publish
			</Button>
			<Toaster toaster={notify} shortcut={null} />
		</>
	);
}
