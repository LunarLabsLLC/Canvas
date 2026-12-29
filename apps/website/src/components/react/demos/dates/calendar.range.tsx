import { Calendar } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Calendar
			aria-label="Stay"
			mode="range"
			defaultValue={{ start: "2027-03-09", end: "2027-03-18" }}
		/>
	);
}
