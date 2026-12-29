import type { MotionConfig as Settings } from "@lunarlabs/canvas-motion";
import { MotionConfig } from "@lunarlabs/canvas-motion/react";
import { type ComponentType, useState } from "react";
import type { Effect } from "../../lib/motion";

const demos = import.meta.glob<ComponentType<{ value: string | number }>>(
	"./demos/*.tsx",
	{ eager: true, import: "default" },
);

export default function Demo({ page }: { page: Effect }) {
	const { effect, control } = page;
	const unit = ["Interval", "Duration"].includes(control.label)
		? " ms"
		: ["Distance", "Size", "Radius"].includes(control.label)
			? " px"
			: "";
	const Example = demos[`./demos/${effect}.tsx`];
	const [quality, setQuality] = useState<Settings["quality"]>("high");
	const [reduced, setReduced] = useState(false);
	const [index, setIndex] = useState(
		effect === "drag" || effect === "press" ? 1 : 0,
	);
	const [run, setRun] = useState(0);
	const value = control.values[index];
	if (!Example || value === undefined)
		throw new Error(`Missing motion example for ${effect}`);
	return (
		<div className="motion-demo">
			<div className="motion-scene">
				<MotionConfig
					key={`${run}-${index}-${quality}-${reduced}`}
					quality={quality}
					reducedMotion={reduced ? "always" : "system"}
				>
					<Example value={value} />
				</MotionConfig>
			</div>
			<div className="motion-controls">
				<label className="motion-field">
					{control.label}
					<select
						name="property"
						value={index}
						onChange={(event) => setIndex(Number(event.currentTarget.value))}
					>
						{control.values.map((choice, i) => (
							<option key={choice} value={i}>
								{`${choice}${unit}`}
							</option>
						))}
					</select>
				</label>
				<label className="motion-field">
					Quality
					<select
						name="quality"
						value={quality}
						onChange={(event) =>
							setQuality(event.currentTarget.value as Settings["quality"])
						}
					>
						<option value="high">High</option>
						<option value="medium">Medium</option>
						<option value="low">Low</option>
					</select>
				</label>
				<label className="motion-reduce">
					<input
						name="reduce-motion"
						type="checkbox"
						checked={reduced}
						onChange={(event) => setReduced(event.currentTarget.checked)}
					/>
					Reduce motion
				</label>
				<button
					type="button"
					className="cv-button cv-button--secondary"
					onClick={() => setRun(run + 1)}
				>
					Replay
				</button>
			</div>
		</div>
	);
}
