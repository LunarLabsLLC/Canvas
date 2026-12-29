import { Calendar } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Calendar
			aria-label="Office days"
			mode="multiple"
			defaultValue={["2027-03-02", "2027-03-04", "2027-03-09"]}
			weekStart={1}
		/>
	);
}
