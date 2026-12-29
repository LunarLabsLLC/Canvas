import { OTPInput } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<OTPInput aria-label="Invite code" length={4} pattern="alphanumeric" />
	);
}
