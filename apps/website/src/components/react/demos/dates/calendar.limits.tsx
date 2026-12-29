import { Calendar } from "@lunarlabs/canvas-ui";

const booked = ["2027-03-16", "2027-03-17", "2027-03-23"];

export default function Demo() {
	return (
		<Calendar
			aria-label="Appointment"
			defaultMonth="2027-03"
			min="2027-03-04"
			max="2027-04-30"
			isDateDisabled={(date) => booked.includes(date)}
		/>
	);
}
