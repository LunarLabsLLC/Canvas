import { Radio, RadioGroup } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<RadioGroup aria-label="Visibility" defaultValue="private">
			<Radio value="private">Private</Radio>
			<Radio value="team">Team</Radio>
			<Radio value="public" disabled>
				Public
			</Radio>
		</RadioGroup>
	);
}
