import type { MotionConfig as Settings } from "@lunarlabs/canvas-motion";
import { MotionConfig } from "@lunarlabs/canvas-motion/react";
import { type ComponentType, useState } from "react";
import { motionDemos } from "../../generated/motion-demos";
import type { Effect } from "../../lib/motion";
import Background from "./Background";

export default function Demo({ page }: { page: Effect }) {
	const { effect, control, background } = page;
	const unit = background
		? "×"
		: ["Interval", "Duration"].includes(control.label)
			? " ms"
			: ["Distance", "Size", "Radius"].includes(control.label)
				? " px"
				: "";

	const [quality, setQuality] = useState<Settings["quality"]>("high");
	const [reduced, setReduced] = useState(false);
	const [index, setIndex] = useState(
		effect === "drag" || effect === "press" ? 1 : 0,
	);
	const [run, setRun] = useState(0);
	const [paused, setPaused] = useState(false);
	const [fps, setFps] = useState(0);
	const [scale, setScale] = useState(1);
	const [count, setCount] = useState(0);
	const value = control.values[index];
	if (value === undefined)
		throw new Error(`Missing motion example for ${effect}`);
	return (
		<div className="motion-demo" data-background={background ? "" : undefined}>
			<Scene
				page={page}
				key={`${run}-${index}-${quality}-${reduced}`}
				value={value}
				quality={quality}
				reduced={reduced}
				paused={paused}
				fps={fps}
				count={count}
				scale={scale}
			/>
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
				{background &&
					[
						{
							label: "FPS cap",
							name: "fps",
							choices: effect === "noise" ? [0, 6, 12] : [0, 12, 20, 30, 60],
							value: fps,
							set: setFps,
						},
						{
							label: "Resolution",
							name: "resolution",
							choices: [1, 0.75, 0.5],
							value: scale,
							set: setScale,
						},
						...(effect === "particle-field"
							? [
									{
										label: "Particles",
										name: "particles",
										choices: [0, 64, 128, 240, 480],
										value: count,
										set: setCount,
									},
								]
							: []),
					].map(({ label, name, choices, value, set }) => (
						<label key={name} className="motion-field">
							{label}
							<select
								name={name}
								value={value}
								onChange={(event) => set(Number(event.currentTarget.value))}
							>
								{choices.map((choice) => (
									<option key={choice} value={choice}>
										{name === "resolution"
											? `${choice * 100}%`
											: choice || "Auto"}
									</option>
								))}
							</select>
						</label>
					))}
				<label className="motion-reduce">
					<input
						name="reduce-motion"
						type="checkbox"
						checked={reduced}
						onChange={(event) => setReduced(event.currentTarget.checked)}
					/>
					Reduce motion
				</label>
				{background && (
					<button
						type="button"
						className="cv-button cv-button--secondary"
						disabled={reduced}
						onClick={() => setPaused(!paused)}
					>
						{paused ? "Resume" : "Pause"}
					</button>
				)}
				<button
					type="button"
					className="cv-button cv-button--secondary"
					onClick={() => {
						setPaused(false);
						setRun(run + 1);
					}}
				>
					Replay
				</button>
			</div>
		</div>
	);
}

export function Scene({
	page: { effect, background },
	value,
	quality,
	reduced,
	paused = false,
	fps,
	count,
	scale = 1,
}: {
	page: Effect;
	value: string | number;
	quality: Settings["quality"];
	reduced: boolean;
	paused?: boolean;
	fps?: number;
	count?: number;
	scale?: number;
}) {
	const Example = motionDemos[effect as keyof typeof motionDemos] as
		| ComponentType<{ value: string | number }>
		| undefined;
	if (!Example && !background)
		throw new Error(`Missing motion example for ${effect}`);
	return (
		<div className="motion-scene">
			<MotionConfig
				quality={quality}
				reducedMotion={reduced ? "always" : "system"}
			>
				{background ? (
					<Background
						name={background}
						speed={Number(value)}
						paused={paused}
						fps={fps || undefined}
						resolutionScale={scale}
						count={count || undefined}
					/>
				) : (
					Example && <Example value={value} />
				)}
			</MotionConfig>
		</div>
	);
}
