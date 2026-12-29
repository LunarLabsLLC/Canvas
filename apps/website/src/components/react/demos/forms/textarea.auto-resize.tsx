import { Textarea } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Textarea
			aria-label="Comment"
			autoResize
			rows={2}
			placeholder="Write a comment"
		/>
	);
}
