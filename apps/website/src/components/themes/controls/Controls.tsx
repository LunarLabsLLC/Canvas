import type { ThemeSettings } from "@lunarlabs/canvas-themes";
import { themeNames } from "@lunarlabs/canvas-themes";
import {
	type DensityName,
	density,
	type FontName,
	palette,
	parseHex,
	parseOklch,
} from "@lunarlabs/canvas-tokens";
import {
	Button,
	Checkbox,
	Field,
	FieldDescription,
	FieldLabel,
	Select,
	Slider,
} from "@lunarlabs/canvas-ui";
import type { ReactNode } from "react";
import { fontChoices } from "../../../lib/themes/fonts";
import { themeLabel } from "../../../lib/themes/roles";
import { ColorField } from "./ColorField";

export type Edit = (control: string, change: Partial<ThemeSettings>) => void;

export function Group({
	title,
	children,
}: {
	title: string;
	children: ReactNode;
}) {
	return (
		<section className="theme-group">
			<h2>{title}</h2>
			{children}
		</section>
	);
}

const defaultNeutral = {
	hue: Math.round(parseOklch(palette.neutral[500].oklch).h),
	strength: 1,
};

const accentHue = (accent: string) =>
	Math.round((accent.startsWith("#") ? parseHex : parseOklch)(accent).h);

export function ColorControls({
	settings: { accent = palette.primary[600].hex.toLowerCase(), neutral },
	edit,
}: {
	settings: ThemeSettings;
	edit: Edit;
}) {
	const tint = neutral ?? defaultNeutral;
	return (
		<Group title="Colour">
			<div className="theme-row">
				<span>Accent</span>
				<ColorField
					label="Accent"
					value={accent}
					onChange={(value) => edit("accent", { accent: value })}
				/>
			</div>
			<Field className="theme-hue">
				<FieldLabel>Neutral hue</FieldLabel>
				<Slider
					max={360}
					value={tint.hue}
					showValue
					format={(degrees) => `${degrees}°`}
					onValueChange={(hue) =>
						edit("neutral-hue", { neutral: { ...tint, hue } })
					}
				/>
			</Field>
			<Field>
				<FieldLabel>Neutral tint</FieldLabel>
				<Slider
					max={4}
					step={0.25}
					value={tint.strength}
					showValue
					format={(strength) => (strength === 0 ? "None" : `${strength}×`)}
					onValueChange={(strength) =>
						edit("neutral-strength", { neutral: { ...tint, strength } })
					}
				/>
			</Field>
			<Button
				variant="secondary"
				size="sm"
				onClick={() =>
					edit("neutral-match", {
						neutral: { ...tint, hue: accentHue(accent) },
					})
				}
			>
				Match neutral to accent
			</Button>
		</Group>
	);
}

const densities = [
	{ value: "auto", label: "Automatic" },
	...Object.keys(density).map((value) => ({ value, label: themeLabel(value) })),
];

export function ShapeControls({
	settings,
	edit,
}: {
	settings: ThemeSettings;
	edit: Edit;
}) {
	return (
		<Group title="Shape">
			<Field>
				<FieldLabel>Corner radius</FieldLabel>
				<Slider
					max={4}
					step={0.25}
					value={settings.radiusScale ?? 1}
					showValue
					format={(scale) => (scale === 0 ? "Square" : `${scale}×`)}
					onValueChange={(radiusScale) => edit("radius", { radiusScale })}
				/>
			</Field>
			<Field>
				<FieldLabel>Density</FieldLabel>
				<Select
					items={densities}
					value={settings.density ?? "auto"}
					onValueChange={(value) =>
						edit("density", {
							density:
								value === "auto"
									? undefined
									: ((value as DensityName | null) ?? undefined),
						})
					}
				/>
				<FieldDescription>
					Automatic is compact with a mouse and comfortable on touch.
				</FieldDescription>
			</Field>
		</Group>
	);
}

const fontRoles: Record<FontName, string> = {
	heading: "Headings",
	body: "Body",
	mono: "Code",
};

export function FontControls({
	settings: { fonts },
	edit,
}: {
	settings: ThemeSettings;
	edit: Edit;
}) {
	return (
		<Group title="Type">
			{(Object.keys(fontRoles) as FontName[]).map((role) => {
				const choices = fontChoices[role];
				const stack = fonts?.[role] ?? choices[0]?.stack ?? [];
				const known = choices.find(
					(choice) => choice.stack.join() === stack.join(),
				);
				const custom = known ? [] : [stack.join(", ")];
				return (
					<Field key={role} className="theme-row">
						<FieldLabel>{fontRoles[role]}</FieldLabel>
						<Select
							items={[...choices.map(({ label }) => label), ...custom]}
							value={known?.label ?? custom[0] ?? null}
							onValueChange={(label) => {
								const next = choices.find((choice) => choice.label === label);
								if (next)
									edit(`font-${role}`, {
										fonts: { ...fonts, [role]: next.stack },
									});
							}}
						/>
					</Field>
				);
			})}
		</Group>
	);
}

export function VariantControls({
	settings: { variants = [] },
	edit,
}: {
	settings: ThemeSettings;
	edit: Edit;
}) {
	return (
		<Group title="Extra themes">
			<p>Light and dark are always exported.</p>
			{themeNames
				.filter((name) => name !== "light" && name !== "dark")
				.map((name) => (
					<Checkbox
						key={name}
						checked={variants.includes(name)}
						onCheckedChange={(checked) => {
							const next = checked
								? [...variants, name]
								: variants.filter((other) => other !== name);
							edit(`variant-${name}`, {
								variants: next.length > 0 ? next : undefined,
							});
						}}
					>
						{themeLabel(name)}
					</Checkbox>
				))}
		</Group>
	);
}
