"use client";

import {
	type CSSProperties,
	useRef,
	useState,
	useSyncExternalStore,
} from "react";
import { IconButton } from "../foundations/icon-button.js";
import { type AreaReason, ColorArea } from "../internal/color/area.js";
import {
	black,
	type ColorFormat,
	formatColor,
	type Hsva,
	parseColor,
} from "../internal/color/convert.js";
import { useFormEvent } from "../internal/form/events.js";
import {
	FieldScope,
	useFieldControl,
	useFieldGroup,
} from "../internal/form/field.js";
import { HiddenValues } from "../internal/form/hidden-values.js";
import { TextInput } from "../internal/form/text.js";
import { useTypedValue } from "../internal/form/typed.js";
import {
	type ChangeHandler,
	type EventDetails,
	useControlled,
} from "../internal/state/change.js";
import { cx, type PartProps } from "../lib/props.js";
import { Radio, RadioGroup } from "./radio-group.js";
import { Select } from "./select.js";
import { Slider } from "./slider.js";

export type { ColorFormat } from "../internal/color/convert.js";

type ColorReason =
	AreaReason | "input-commit" | "swatch-press" | "eye-dropper" | "reset";

export interface ColorSwatch {
	value: string;
	label: string;
}

const english = {
	saturation: "Saturation",
	brightness: "Brightness",
	hue: "Hue",
	opacity: "Opacity",
	format: "Colour format",
	code: "Colour code",
	swatches: "Swatches",
	eyeDropper: "Pick a colour from the screen",
	invalid: "Enter a colour like #0f766e",
};

export type ColorPickerLabels = typeof english;

export type ColorPickerProps = Omit<
	PartProps<"div">,
	"children" | "defaultValue"
> & {
	value?: string;
	defaultValue?: string;
	onValueChange?: ChangeHandler<string, ColorReason>;
	format?: ColorFormat;
	alpha?: boolean;
	swatches?: (string | ColorSwatch)[];
	labels?: Partial<ColorPickerLabels>;
	disabled?: boolean;
	readOnly?: boolean;
	name?: string;
	form?: string;
};

interface ScreenPicker {
	EyeDropper?: new () => { open(): Promise<{ sRGBHex: string }> };
}

const formats = (["hex", "rgb", "oklch"] as const).map((value) => ({
	value,
	label: value.toUpperCase(),
}));

type SliderChange = EventDetails<AreaReason | "reset">;

const useScreenPicker = () =>
	useSyncExternalStore(
		() => () => {},
		() => (window as ScreenPicker).EyeDropper,
		() => undefined,
	);

export function ColorPicker({
	value: controlled,
	defaultValue = "#000000",
	onValueChange,
	format = "hex",
	alpha = true,
	swatches = [],
	labels: ownLabels,
	disabled: ownDisabled,
	readOnly = false,
	name: ownName,
	form,
	className,
	...props
}: ColorPickerProps) {
	const input = useRef<HTMLInputElement>(null);
	const labels = { ...english, ...ownLabels };
	const EyeDropper = useScreenPicker();
	const [value, change] = useControlled(
		controlled,
		defaultValue,
		onValueChange,
	);
	const [shown, setShown] = useState(format);
	const [held, setHeld] = useState<{ value: string; color: Hsva }>();
	const color =
		held?.value === value ? held.color : (parseColor(value) ?? black);
	const {
		name,
		disabled,
		"aria-describedby": describedBy,
	} = useFieldControl({ ...props, name: ownName, disabled: ownDisabled }, true);
	const labelledBy = useFieldGroup(props);
	const locked = disabled || readOnly;

	const set = (part: Partial<Hsva>, reason: ColorReason, event?: Event) => {
		const next = { ...color, ...part, ...(!alpha && { alpha: 1 }) };
		const text = formatColor(next, format);
		const kept = change(text, reason, event);
		if (kept) setHeld({ value: text, color: next });
		return kept;
	};
	const slide = (part: Partial<Hsva>, { reason, event }: SliderChange) => {
		if (reason !== "reset") set(part, reason, event);
	};
	const pick = (text: string, reason: ColorReason, event?: Event) => {
		const next = parseColor(text);
		return next !== undefined && set(next, reason, event);
	};
	const typed = useTypedValue({
		input,
		value,
		resolve: (text) =>
			parseColor(text) ? { value: text } : { problem: labels.invalid },
		change: (text, event) => text !== null && pick(text, "input-commit", event),
	});
	useFormEvent("reset", input, (event) => {
		change(defaultValue, "reset", event);
	});

	const code = (color: Hsva) => formatColor(color, "hex");
	const chips = swatches.map((swatch) =>
		typeof swatch === "string" ? { value: swatch, label: swatch } : swatch,
	);
	const own = {
		...props,
		role: "group",
		"aria-labelledby": labelledBy,
		"aria-describedby": describedBy,
		"aria-disabled": disabled,
		className: cx("cv-color", className),
		style: {
			"--color-hue": code({
				...black,
				hue: color.hue,
				saturation: 1,
				brightness: 1,
			}),
			"--color": code({ ...color, alpha: 1 }),
			...props.style,
		} as CSSProperties,
	};
	return (
		<div {...own}>
			<FieldScope value={null}>
				<ColorArea
					x={color.saturation * 100}
					y={color.brightness * 100}
					labels={{ x: labels.saturation, y: labels.brightness }}
					disabled={disabled}
					readOnly={readOnly}
					onMove={({ x, y }, reason, event) =>
						set({ saturation: x / 100, brightness: y / 100 }, reason, event)
					}
				/>
				<div className="cv-color-channels">
					{EyeDropper && (
						<IconButton
							aria-label={labels.eyeDropper}
							disabled={locked}
							onClick={() =>
								new EyeDropper().open().then(
									({ sRGBHex }) => pick(sRGBHex, "eye-dropper"),
									() => {},
								)
							}
						>
							<span className="cv-glyph cv-glyph--pipette" aria-hidden="true" />
						</IconButton>
					)}
					<div>
						<Slider
							className="cv-color-hue"
							aria-label={labels.hue}
							max={360}
							value={Math.round(color.hue)}
							format={(degrees) => `${degrees}°`}
							disabled={disabled}
							readOnly={readOnly}
							onValueChange={(hue, details) => slide({ hue }, details)}
						/>
						{alpha && (
							<Slider
								className="cv-color-alpha"
								aria-label={labels.opacity}
								value={Math.round(color.alpha * 100)}
								format={(percent) => `${percent}%`}
								disabled={disabled}
								readOnly={readOnly}
								onValueChange={(percent, details) =>
									slide({ alpha: percent / 100 }, details)
								}
							/>
						)}
					</div>
				</div>
				<div className="cv-color-code">
					<Select
						aria-label={labels.format}
						items={formats}
						value={shown}
						defaultValue={format}
						disabled={disabled}
						onValueChange={(next) => setShown(next as ColorFormat)}
					/>
					<TextInput
						ref={input}
						type="text"
						dir="ltr"
						className="cv-input"
						aria-label={labels.code}
						aria-invalid={typed.problem ? true : undefined}
						autoComplete="off"
						spellCheck={false}
						form={form}
						disabled={disabled}
						readOnly={readOnly}
						value={typed.draft ?? formatColor(color, shown)}
						onChange={({ currentTarget }) => typed.write(currentTarget.value)}
						onBlur={({ nativeEvent }) => typed.commit(nativeEvent)}
						onKeyDown={(event) => {
							if (
								event.key === "Enter" &&
								!typed.commit(event.nativeEvent, true)
							)
								event.preventDefault();
						}}
					/>
				</div>
				{chips.length > 0 && (
					<RadioGroup
						orientation="horizontal"
						aria-label={labels.swatches}
						disabled={disabled}
						readOnly={readOnly}
						value={
							chips.find((chip) => {
								const known = parseColor(chip.value);
								return known && code(known) === code(color);
							})?.value ?? null
						}
						onValueChange={(next, { event }) => {
							if (next !== null) pick(next, "swatch-press", event);
						}}
					>
						{chips.map((chip) => (
							<Radio
								key={chip.value}
								value={chip.value}
								className="cv-color-swatch"
								aria-label={chip.label}
								style={{ "--color": chip.value } as CSSProperties}
							/>
						))}
					</RadioGroup>
				)}
			</FieldScope>
			<HiddenValues
				name={name}
				form={form}
				disabled={disabled}
				values={[value]}
			/>
		</div>
	);
}
