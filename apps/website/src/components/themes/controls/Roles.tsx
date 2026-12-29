import { Close } from "@lunarlabs/canvas-icons/react";
import type { Theme, ThemeName, ThemeSettings } from "@lunarlabs/canvas-themes";
import type { SemanticColorName } from "@lunarlabs/canvas-tokens";
import { Field, FieldLabel, IconButton, Select } from "@lunarlabs/canvas-ui";
import { useState } from "react";
import { roleHex, roleItems, themeLabel } from "../../../lib/themes/roles";
import { ColorField } from "./ColorField";
import { type Edit, Group } from "./Controls";

type Colors = NonNullable<ThemeSettings["colors"]>;

export function withRole(
	colors: Colors = {},
	theme: ThemeName,
	role: SemanticColorName,
	value: string | undefined,
): Colors | undefined {
	const { [role]: _replaced, ...others } = colors[theme] ?? {};
	const next = value === undefined ? others : { ...others, [role]: value };
	const { [theme]: _theme, ...rest } = colors;
	const merged =
		Object.keys(next).length > 0 ? { ...rest, [theme]: next } : rest;
	return Object.keys(merged).length > 0 ? merged : undefined;
}

export function RoleControls({
	themes,
	colors,
	edit,
}: {
	themes: Theme[];
	colors: Colors | undefined;
	edit: Edit;
}) {
	const [target, setTarget] = useState<ThemeName>("light");
	const [role, setRole] = useState<SemanticColorName>("text-secondary");
	const theme = themes.find(({ base }) => base === target) ?? themes[0];
	if (!theme) return null;
	const set = (
		name: ThemeName,
		changed: SemanticColorName,
		value: string | undefined,
	) =>
		edit(`role-${name}-${changed}`, {
			colors: withRole(colors, name, changed, value),
		});
	const custom = themes.flatMap((source) =>
		(Object.keys(colors?.[source.base] ?? {}) as SemanticColorName[]).map(
			(changed) => ({ source, changed }),
		),
	);
	return (
		<Group title="Single colours">
			<Field className="theme-row">
				<FieldLabel>Theme</FieldLabel>
				<Select
					items={themes.map(({ base }) => ({
						value: base,
						label: themeLabel(base),
					}))}
					value={theme.base}
					onValueChange={(value) => value && setTarget(value as ThemeName)}
				/>
			</Field>
			<Field className="theme-row">
				<FieldLabel>Colour</FieldLabel>
				<Select
					items={roleItems}
					value={role}
					onValueChange={(value) =>
						value && setRole(value as SemanticColorName)
					}
				/>
			</Field>
			<div className="theme-row">
				<span>Value</span>
				<ColorField
					label={`${themeLabel(theme.base)} ${role}`}
					value={roleHex(theme, role)}
					onChange={(value) => set(theme.base, role, value)}
				/>
			</div>
			{custom.length > 0 && (
				<ul className="theme-custom" aria-label="Changed colours">
					{custom.map(({ source, changed }) => (
						<li key={`${source.base}-${changed}`}>
							<span
								className="theme-dot"
								style={{ backgroundColor: roleHex(source, changed) }}
							/>
							<span>
								{changed} <small>{themeLabel(source.base)}</small>
							</span>
							<IconButton
								size="sm"
								aria-label={`Reset ${changed} in ${themeLabel(source.base)}`}
								onClick={() => set(source.base, changed, undefined)}
							>
								<Close size={16} />
							</IconButton>
						</li>
					))}
				</ul>
			)}
		</Group>
	);
}
