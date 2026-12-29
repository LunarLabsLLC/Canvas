"use client";

import {
	type ChangeEvent,
	type KeyboardEvent,
	type MouseEvent,
	type PointerEvent,
	useRef,
	useState,
} from "react";
import { isRtl } from "../internal/focus/roving.js";
import { useFormEvent } from "../internal/form/events.js";
import { useFieldControl, useFieldGroup } from "../internal/form/field.js";
import { usePageLocale } from "../internal/form/locale.js";
import { mergeRefs } from "../internal/render/render-element.js";
import {
	bounds,
	fraction,
	moveThumb,
	nearestThumb,
} from "../internal/slider/values.js";
import {
	type ChangeHandler,
	type EventDetails,
	useControlled,
} from "../internal/state/change.js";
import { cx, type PartProps } from "../lib/props.js";

type SliderReason = "drag" | "step-key" | "accessibility-adjust" | "reset";

export type SliderProps<Value extends number | number[] = number> = Omit<
	PartProps<"div">,
	"children" | "defaultValue"
> & {
	value?: Value;
	defaultValue?: Value;
	onValueChange?: ChangeHandler<Value, SliderReason>;
	onValueCommit?: (value: Value, details: EventDetails<SliderReason>) => void;
	min?: number;
	max?: number;
	step?: number;
	largeStep?: number;
	orientation?: "horizontal" | "vertical";
	minStepsBetweenThumbs?: number;
	disabled?: boolean;
	readOnly?: boolean;
	name?: string;
	form?: string;
	format?: Intl.NumberFormatOptions | ((value: number) => string);
	locale?: string;
	thumbLabels?: string[];
	showValue?: boolean;
};

const focusOnly = { preventScroll: true, focusVisible: false } as FocusOptions;

export function Slider<Value extends number | number[] = number>({
	value: controlled,
	defaultValue,
	onValueChange,
	onValueCommit,
	min = 0,
	max = 100,
	step = 1,
	largeStep = step * 10,
	orientation = "horizontal",
	minStepsBetweenThumbs = 0,
	disabled: ownDisabled,
	readOnly = false,
	name: ownName,
	form,
	format,
	locale: ownLocale,
	thumbLabels,
	showValue = false,
	id: ownId,
	"aria-label": label,
	"aria-labelledby": labelledBy,
	"aria-describedby": describedBy,
	"aria-invalid": invalid,
	className,
	ref,
	...props
}: SliderProps<Value>) {
	const initial = (defaultValue ?? Math.max(min, 0)) as Value;
	const root = useRef<HTMLDivElement>(null);
	const track = useRef<HTMLDivElement>(null);
	const inputs = useRef<(HTMLInputElement | null)[]>([]);
	const grab = useRef({ index: -1, offset: 0 });
	const [dragging, setDragging] = useState(-1);
	const [value, change, latest] = useControlled(
		controlled,
		initial,
		onValueChange,
	);
	const values = [value].flat() as number[];
	const single = values.length === 1;
	const vertical = orientation === "vertical";
	const scale = { min, max, step, gap: minStepsBetweenThumbs };
	const pageLocale = usePageLocale();
	const group = useFieldGroup({
		"aria-label": label,
		"aria-labelledby": labelledBy,
	});
	const { id, name, disabled, ...field } = useFieldControl(
		{
			id: ownId,
			name: ownName,
			disabled: ownDisabled,
			"aria-describedby": describedBy,
			"aria-invalid": invalid,
		},
		!single,
	);
	useFormEvent("reset", root, (event) => change(initial, "reset", event));

	const text = (amount: number) =>
		typeof format === "function"
			? format(amount)
			: new Intl.NumberFormat(ownLocale ?? pageLocale, format).format(amount);
	const shape = (next: number[]) =>
		(Array.isArray(value) ? next : next[0]) as Value;
	const move = (
		index: number,
		wanted: number,
		reason: SliderReason,
		event: Event,
	) => {
		const before = [latest.current].flat() as number[];
		const next = moveThumb(before, index, wanted, scale);
		if (readOnly || next[index] === before[index]) return;
		if (change(shape(next), reason, event) && reason !== "drag")
			onValueCommit?.(shape(next), { reason, event });
	};
	const valueAt = ({ clientX, clientY }: PointerEvent) => {
		const element = track.current as HTMLElement;
		const { left, bottom, width, height } = element.getBoundingClientRect();
		const along = vertical
			? (bottom - clientY) / (height || 1)
			: (clientX - left) / (width || 1);
		const reached = !vertical && isRtl(element) ? 1 - along : along;
		return min + reached * (max - min);
	};

	const onPointerDown = (event: PointerEvent<HTMLElement>) => {
		if (disabled || event.button !== 0) return;
		const thumbs = [
			...event.currentTarget.querySelectorAll(".cv-slider-thumb"),
		];
		const wanted = valueAt(event);
		const held = thumbs.indexOf(
			(event.target as Element).closest(".cv-slider-thumb") as Element,
		);
		const stacked = values.filter((other) => other === values[held]).length > 1;
		const index = held < 0 || stacked ? nearestThumb(values, wanted) : held;
		const offset = held < 0 ? 0 : (values[index] ?? 0) - wanted;
		grab.current = { index, offset };
		setDragging(index);
		event.currentTarget.setPointerCapture(event.pointerId);
		inputs.current[index]?.focus(focusOnly);
		move(index, wanted + offset, "drag", event.nativeEvent);
	};
	const onPointerMove = (event: PointerEvent) => {
		const { index, offset } = grab.current;
		if (index >= 0)
			move(index, valueAt(event) + offset, "drag", event.nativeEvent);
	};
	const onRelease = ({ nativeEvent }: PointerEvent) => {
		if (grab.current.index < 0) return;
		grab.current = { index: -1, offset: 0 };
		setDragging(-1);
		if (!readOnly)
			onValueCommit?.(latest.current, {
				reason: "drag",
				event: nativeEvent,
			});
	};
	const onKeyDown = (index: number, event: KeyboardEvent) => {
		if (event.altKey || event.ctrlKey || event.metaKey) return;
		const { low, high } = bounds(values, index, scale);
		const size = event.shiftKey ? largeStep : step;
		const forward = isRtl(event.currentTarget) ? -size : size;
		const now = values[index] ?? min;
		const target = {
			ArrowUp: now + size,
			ArrowDown: now - size,
			ArrowRight: now + forward,
			ArrowLeft: now - forward,
			PageUp: now + largeStep,
			PageDown: now - largeStep,
			Home: low,
			End: high,
		}[event.key];
		if (target === undefined) return;
		event.preventDefault();
		move(index, target, "step-key", event.nativeEvent);
	};

	const drag = {
		onMouseDown: (event: MouseEvent) => event.preventDefault(),
		onPointerDown,
		onPointerMove,
		onPointerUp: onRelease,
		onPointerCancel: onRelease,
	};
	const percent = (amount: number) => `${fraction(amount, scale) * 100}%`;
	const filled = fraction(values.at(-1) ?? min, scale);
	const from = single ? 0 : fraction(values[0] ?? min, scale);
	const [start, length] = [`${from * 100}%`, `${(filled - from) * 100}%`];
	return (
		<div
			{...props}
			ref={mergeRefs(root, ref)}
			className={cx("cv-slider", vertical && "cv-slider--vertical", className)}
			data-disabled={disabled ? "" : undefined}
			{...(!single && {
				id: ownId,
				role: "group",
				"aria-label": label,
				"aria-labelledby": group,
				"aria-describedby": field["aria-describedby"],
			})}
		>
			{showValue && (
				<span className="cv-slider-value" suppressHydrationWarning>
					{values.map(text).join(" – ")}
				</span>
			)}
			<div className="cv-slider-control" {...drag}>
				<div ref={track} className="cv-slider-track">
					<div
						className="cv-slider-fill"
						style={
							vertical
								? { insetBlockEnd: start, blockSize: length }
								: { marginInlineStart: start, inlineSize: length }
						}
					/>
					{[...values.keys()].map((index) => {
						const amount = values[index] ?? min;
						const { low, high } = bounds(values, index, scale);
						return (
							<div
								key={index}
								className="cv-slider-thumb"
								data-dragging={dragging === index ? "" : undefined}
								style={{
									[vertical ? "insetBlockEnd" : "insetInlineStart"]:
										percent(amount),
								}}
							>
								<input
									ref={(input) => {
										inputs.current[index] = input;
									}}
									{...field}
									{...(single && { id, name, form })}
									type="range"
									aria-label={
										thumbLabels?.[index] ?? (single ? label : undefined)
									}
									aria-labelledby={single ? labelledBy : undefined}
									aria-orientation={vertical ? "vertical" : undefined}
									aria-valuetext={format && text(amount)}
									aria-readonly={readOnly || undefined}
									disabled={disabled}
									min={low}
									max={high}
									step={step}
									value={amount}
									onKeyDown={(event) => onKeyDown(index, event)}
									onChange={({
										currentTarget,
										nativeEvent,
									}: ChangeEvent<HTMLInputElement>) =>
										move(
											index,
											Number(currentTarget.value),
											"accessibility-adjust",
											nativeEvent,
										)
									}
								/>
							</div>
						);
					})}
				</div>
			</div>
			{!single && name && (
				<input
					type="hidden"
					name={name}
					form={form}
					disabled={disabled}
					value={values.join("/")}
				/>
			)}
		</div>
	);
}
