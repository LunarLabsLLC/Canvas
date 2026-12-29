import * as Base from "@ui-sdk/react/slider";
import { cx, type PartProps } from "../lib/props.js";

export type SliderProps<Value extends number | number[] = number> = Omit<
	PartProps<typeof Base.Slider<Value>>,
	"children" | "orientation"
> & {
	thumbLabels?: string[];
	showValue?: boolean;
};

export function Slider<Value extends number | number[] = number>({
	thumbLabels,
	showValue = false,
	"aria-label": label,
	className,
	...props
}: SliderProps<Value>) {
	const values = [props.value ?? props.defaultValue ?? 0].flat();
	const single = values.length === 1;
	return (
		<Base.Slider<Value>
			aria-label={single ? undefined : label}
			className={cx("cv-slider", className)}
			{...props}
		>
			{showValue && <Base.SliderValue className="cv-slider-value" />}
			<Base.SliderControl className="cv-slider-control">
				<Base.SliderTrack className="cv-slider-track">
					<Base.SliderIndicator className="cv-slider-fill" />
					{[...values.keys()].map((index) => (
						<Base.SliderThumb
							key={index}
							index={index}
							aria-label={thumbLabels?.[index] ?? (single ? label : undefined)}
							className="cv-slider-thumb"
						/>
					))}
				</Base.SliderTrack>
			</Base.SliderControl>
		</Base.Slider>
	);
}
