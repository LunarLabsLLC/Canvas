import {
	density,
	formatOklch,
	resolveColor,
	steps,
} from "@lunarlabs/canvas-tokens";
import type { ThemeFamily } from "../create/create.js";
import { fontsFor, radiusFor } from "./css.js";

export function typescriptModule(name: string, themes: ThemeFamily): string {
	const [shared] = themes;
	const value = {
		name,
		palette: Object.fromEntries(
			Object.entries(shared.palette).map(([ramp, swatches]) => [
				ramp,
				Object.fromEntries(steps.map((step) => [step, swatches[step].hex])),
			]),
		),
		schemes: Object.fromEntries(
			themes.map(({ name, scheme, colors, palette }) => [
				name,
				{
					scheme,
					colors: Object.fromEntries(
						Object.entries(colors).map(([role, color]) => [
							role,
							formatOklch(resolveColor(color, palette)),
						]),
					),
				},
			]),
		),
		radius: radiusFor(shared),
		...(shared.density && { density: density[shared.density] }),
		fonts: fontsFor(shared),
	};
	return `export const theme = ${JSON.stringify(value, null, "\t")} as const;

export type Theme = typeof theme;
`;
}
