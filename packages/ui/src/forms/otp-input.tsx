import * as Base from "@ui-sdk/react/otp-input";
import { cx, type PartProps } from "../lib/props.js";

export type OTPInputProps = Omit<
	PartProps<typeof Base.OTPInput>,
	"children" | "maxLength"
> & { length?: number };

export function OTPInput({ length = 6, className, ...props }: OTPInputProps) {
	return (
		<Base.OTPInput
			maxLength={length}
			className={cx("cv-otp", className)}
			{...props}
		>
			<Base.OTPInputGroup className="cv-otp-slots">
				{[...Array(length).keys()].map((index) => (
					<Base.OTPInputSlot
						key={index}
						index={index}
						className="cv-otp-slot"
					/>
				))}
			</Base.OTPInputGroup>
		</Base.OTPInput>
	);
}
