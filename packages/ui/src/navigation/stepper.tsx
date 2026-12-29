"use client";

import { type ReactNode, useId } from "react";
import { visuallyHidden } from "../internal/live/hidden.js";
import { type ChangeHandler, useControlled } from "../internal/state/change.js";
import { cx, type PartProps } from "../lib/props.js";

export interface Step {
	label: string;
	description?: ReactNode;
	complete?: boolean;
	error?: boolean;
	disabled?: boolean;
}

export type StepperProps = Omit<PartProps<"nav">, "children"> & {
	steps: readonly Step[];
	step?: number;
	defaultStep?: number;
	onStepChange?: ChangeHandler<number, "item-press">;
	linear?: boolean;
	orientation?: "horizontal" | "vertical";
	completeLabel?: string;
	errorLabel?: string;
};

export function Stepper({
	steps,
	step: controlled,
	defaultStep = 1,
	onStepChange,
	linear = true,
	orientation = "horizontal",
	completeLabel = "Completed",
	errorLabel = "Error",
	className,
	...props
}: StepperProps) {
	const id = useId();
	const [current, change] = useControlled(
		controlled,
		defaultStep,
		onStepChange,
	);
	const readOnly = controlled !== undefined && !onStepChange;
	const states = steps.map(({ error, complete }, index) => {
		if (error) return "error";
		return (complete ?? (linear && index + 1 < current))
			? "complete"
			: undefined;
	});
	const unfinished = states.findIndex((state) => state !== "complete");
	const furthest =
		linear && unfinished >= 0
			? Math.max(current, unfinished + 1)
			: steps.length;

	return (
		<nav aria-label="Progress" {...props}>
			<ol
				className={cx("cv-stepper", className)}
				data-orientation={orientation}
			>
				{steps.map(({ label, description, disabled }, index) => {
					const number = index + 1;
					const state = states[index];
					const shared = {
						className: "cv-stepper-step",
						"aria-current": number === current ? ("step" as const) : undefined,
						"aria-describedby": description ? `${id}-${number}` : undefined,
						children: (
							<>
								<span className="cv-stepper-marker" aria-hidden="true">
									{state === "complete" && (
										<span className="cv-glyph cv-glyph--check" />
									)}
									{state === "error" && "!"}
									{!state && number}
								</span>
								<span className="cv-stepper-label">{label}</span>{" "}
								{state && (
									<span style={visuallyHidden}>
										{state === "error" ? errorLabel : completeLabel}
									</span>
								)}
							</>
						),
					};
					return (
						<li key={label} data-state={state}>
							{!readOnly && (disabled || number <= furthest) ? (
								<button
									type="button"
									disabled={disabled}
									onClick={({ nativeEvent }) =>
										change(number, "item-press", nativeEvent)
									}
									{...shared}
								/>
							) : (
								<span {...shared} />
							)}
							{description && (
								<div id={`${id}-${number}`} className="cv-stepper-description">
									{description}
								</div>
							)}
						</li>
					);
				})}
			</ol>
		</nav>
	);
}
