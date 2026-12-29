import { External, Refresh, Sliders } from "@lunarlabs/canvas-icons/react";
import { presets } from "@lunarlabs/canvas-themes";
import { palette } from "@lunarlabs/canvas-tokens";
import {
	Button,
	IconButton,
	Input,
	Slider,
	Switch,
} from "@lunarlabs/canvas-ui";
import { lazy, Suspense, useState } from "react";
import { effects } from "../../../website/src/lib/motion";
import { themeLabel } from "../../../website/src/lib/themes/roles";
import type { Field, Recipe, Value } from "../config/fields";
import { accepts, type Config, select } from "../config/share";

const Theme = lazy(() => import("./Theme"));

function Control({
	field,
	value,
	change,
}: {
	field: Field;
	value: Value | undefined;
	change: (value: Value | undefined) => void;
}) {
	const { label, choices, key, range } = field;
	const [invalid, setInvalid] = useState<string>();
	if (choices) {
		const show = (item: Value) => {
			if (key === "resolutionScale") return `${Number(item) * 100}%`;
			if ((key === "fps" || key === "count") && !item) return "Auto";
			if (key.endsWith(".size")) return String(item).toUpperCase();
			return themeLabel(String(item));
		};
		if (
			key.endsWith(".size") &&
			choices.length === 3 &&
			field.initial !== undefined
		)
			return (
				<fieldset className="size-options">
					<legend>{label}</legend>
					{[...choices].reverse().map((item) => (
						<button
							type="button"
							key={String(item)}
							aria-pressed={item === value}
							onClick={() => change(item)}
						>
							{show(item)}
						</button>
					))}
				</fieldset>
			);
		return (
			<label className="property">
				<span>{label}</span>
				<select
					className="cv-input"
					value={String(value ?? "")}
					onChange={(e) =>
						change(choices.find((item) => String(item) === e.target.value))
					}
				>
					{field.initial === undefined && <option value="">Default</option>}
					{choices.map((item) => (
						<option key={String(item)} value={String(item)}>
							{show(item)}
						</option>
					))}
				</select>
			</label>
		);
	}
	if (range)
		return (
			<div className="range-control">
				<span>{label}</span>
				<Slider
					aria-label={label}
					min={range[0]}
					max={range[1]}
					step={range[2]}
					value={Number(value)}
					onValueChange={change}
					showValue
				/>
			</div>
		);
	if (typeof value === "boolean")
		return (
			<div className="property">
				<span>{label}</span>
				<Switch aria-label={label} checked={value} onCheckedChange={change} />
			</div>
		);
	if (key === "colour")
		return (
			<label className="property">
				<span>{label}</span>
				<span className="colour">
					<input
						type="color"
						value={String(value)}
						onChange={(e) => change(e.target.value)}
					/>
					{value}
				</span>
			</label>
		);
	return (
		<label htmlFor={key} className="property">
			<span>{label}</span>
			<Input
				id={key}
				value={invalid ?? String(value ?? "")}
				maxLength={96}
				aria-invalid={invalid !== undefined}
				autoComplete="off"
				onValueChange={(text) => {
					if (accepts(field, text)) {
						setInvalid(undefined);
						change(text || (field.initial === undefined ? undefined : ""));
					} else setInvalid(text);
				}}
			/>
			{invalid !== undefined && (
				<small role="alert">
					Use plain text without links, markup or special symbols.
				</small>
			)}
		</label>
	);
}

type Edit = (change: Partial<Config>) => void;
export default function Inspector({
	config,
	item,
	editTheme,
	edit,
}: {
	config: Config;
	item: Recipe;
	edit: Edit;
	editTheme: () => void;
}) {
	const { tool, name, values, theme } = config;
	const [reset, setReset] = useState(0);
	const groups = Object.groupBy(item.fields, (field) =>
		field.key.includes(".") ? (field.key.split(".")[0] ?? "") : "Properties",
	);
	const isTheme = tool === "Themes";
	const href =
		tool === "Components"
			? `/docs/react/${name}/`
			: tool === "Icons"
				? "/icons/"
				: isTheme
					? "/themes/"
					: effects.find((e) => e.effect === name)?.href;
	return (
		<aside tabIndex={-1} className="inspector" aria-label="Inspector">
			<div className="panel-heading">
				<h2>{item.title}</h2>
				<IconButton
					size="sm"
					aria-label="Reset properties"
					title="Reset properties"
					onClick={() => {
						edit(select(tool, name, config));
						setReset(reset + 1);
					}}
				>
					<Refresh />
				</IconButton>
			</div>
			<div className="inspector-scroll" key={reset}>
				{isTheme ? (
					<Suspense fallback={<p>Loading theme controls…</p>}>
						<Theme settings={theme} change={(theme) => edit({ theme })} />
					</Suspense>
				) : (
					<>
						{Object.entries(groups).map(
							([part, fields]) =>
								fields && (
									<section key={part} className="property-group">
										<h3>
											{Object.keys(groups).length === 1 ? "Properties" : part}
										</h3>
										{fields.map((field) =>
											field.key === "stroke" &&
											values.style === "solid" ? null : (
												<Control
													key={field.key}
													field={field}
													value={values[field.key]}
													change={(value) => {
														const next = { ...values };
														if (value === undefined) delete next[field.key];
														else next[field.key] = value;
														edit({ values: next });
													}}
												/>
											),
										)}
									</section>
								),
						)}
						{tool !== "Icons" && (
							<section className="property-group">
								<h3>Theme</h3>
								<div className="swatches">
									{presets.map((preset) => (
										<button
											type="button"
											key={preset.name}
											title={themeLabel(preset.name)}
											aria-label={`${themeLabel(preset.name)} theme`}
											aria-pressed={
												JSON.stringify(theme) === JSON.stringify(preset)
											}
											onClick={() => edit({ theme: preset })}
										>
											<span
												style={{
													background: preset.accent ?? palette.primary[600].hex,
												}}
											/>
										</button>
									))}
								</div>
								<Button size="sm" variant="secondary" onClick={editTheme}>
									<Sliders />
									Edit theme
								</Button>
							</section>
						)}
					</>
				)}
				<a
					className="reference-link"
					href={href}
					target="_blank"
					rel="noreferrer"
				>
					{isTheme
						? "Full theme editor"
						: tool === "Icons"
							? "Icon explorer"
							: "View documentation"}
					<External size={16} />
				</a>
			</div>
		</aside>
	);
}
