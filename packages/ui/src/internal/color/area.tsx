import {
	type ChangeEvent,
	type KeyboardEvent,
	type MouseEvent,
	type PointerEvent,
	useRef,
	useState,
} from "react";
import { isRtl } from "../focus/roving.js";

type Axis = "x" | "y";
export type Point = Record<Axis, number>;
export type AreaReason = "drag" | "step-key" | "accessibility-adjust";

const largeStep = 10;
const focusOnly = { preventScroll: true, focusVisible: false } as FocusOptions;
const within = (value: number) => Math.min(100, Math.max(0, value));

export function ColorArea({
	x,
	y,
	labels,
	disabled,
	readOnly,
	onMove,
}: Point & {
	labels: Record<Axis, string>;
	disabled?: boolean;
	readOnly?: boolean;
	onMove(point: Point, reason: AreaReason, event: Event): void;
}) {
	const area = useRef<HTMLDivElement>(null);
	const inputs = useRef<Partial<Record<Axis, HTMLInputElement | null>>>({});
	const [axis, setAxis] = useState<Axis>("x");
	const [dragging, setDragging] = useState(false);
	const point = { x: Math.round(x), y: Math.round(y) };

	const move = (next: Point, reason: AreaReason, event: Event) => {
		if (!readOnly && (next.x !== point.x || next.y !== point.y))
			onMove(next, reason, event);
	};
	const drag = ({ clientX, clientY, nativeEvent }: PointerEvent) => {
		const element = area.current as HTMLElement;
		const { left, bottom, width, height } = element.getBoundingClientRect();
		const along = within(((clientX - left) / (width || 1)) * 100);
		const up = within(((bottom - clientY) / (height || 1)) * 100);
		move(
			{
				x: Math.round(isRtl(element) ? 100 - along : along),
				y: Math.round(up),
			},
			"drag",
			nativeEvent,
		);
	};
	const onPointerDown = (event: PointerEvent<HTMLElement>) => {
		if (disabled || event.button !== 0) return;
		event.currentTarget.setPointerCapture(event.pointerId);
		inputs.current[axis]?.focus(focusOnly);
		setDragging(true);
		drag(event);
	};
	const onKeyDown = (event: KeyboardEvent) => {
		if (event.altKey || event.ctrlKey || event.metaKey) return;
		const size = event.shiftKey ? largeStep : 1;
		const forward = isRtl(event.currentTarget) ? -size : size;
		const steps: Record<string, [Axis, number]> = {
			ArrowUp: ["y", size],
			ArrowDown: ["y", -size],
			ArrowRight: ["x", forward],
			ArrowLeft: ["x", -forward],
			PageUp: ["y", largeStep],
			PageDown: ["y", -largeStep],
			Home: ["x", -100],
			End: ["x", 100],
		};
		const [along, by] = steps[event.key] ?? [];
		if (!along || !by) return;
		event.preventDefault();
		setAxis(along);
		inputs.current[along]?.focus();
		move(
			{ ...point, [along]: within(point[along] + by) },
			"step-key",
			event.nativeEvent,
		);
	};
	const input = (along: Axis) => (
		<input
			ref={(element) => {
				inputs.current[along] = element;
			}}
			type="range"
			min={0}
			max={100}
			value={point[along]}
			tabIndex={along === axis ? 0 : -1}
			aria-label={labels[along]}
			aria-valuetext={`${point[along]}%`}
			aria-orientation={along === "y" ? "vertical" : undefined}
			aria-readonly={readOnly || undefined}
			disabled={disabled}
			onKeyDown={onKeyDown}
			onChange={({
				currentTarget,
				nativeEvent,
			}: ChangeEvent<HTMLInputElement>) =>
				move(
					{ ...point, [along]: Number(currentTarget.value) },
					"accessibility-adjust",
					nativeEvent,
				)
			}
		/>
	);
	const handlers = {
		onMouseDown: (event: MouseEvent) => event.preventDefault(),
		onPointerDown,
		onPointerMove: (event: PointerEvent) => dragging && drag(event),
		onPointerUp: () => setDragging(false),
		onPointerCancel: () => setDragging(false),
	};
	return (
		<div ref={area} className="cv-color-area" {...handlers}>
			<div
				className="cv-color-thumb"
				data-dragging={dragging ? "" : undefined}
				style={{
					insetInlineStart: `${point.x}%`,
					insetBlockEnd: `${point.y}%`,
				}}
			>
				{input("x")}
				{input("y")}
			</div>
		</div>
	);
}
