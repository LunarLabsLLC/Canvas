import { effects } from "../../../website/src/lib/motion";
import { catalog } from "./catalog";
import type { Field } from "./fields";

catalog.Motion = effects.map(
	({ effect: name, title, control, background, href }, index) => {
		const fields: Field[] = [
			{
				key: "value",
				label: control.label,
				initial: control.values[name === "drag" || name === "press" ? 1 : 0],
				choices: [...control.values],
			},
			{
				key: "quality",
				label: "Quality",
				choices: ["high", "medium", "low"],
				initial: "high",
			},
			{ key: "reduced", label: "Reduce motion", initial: false },
		];
		if (background) {
			fields.push(
				{
					key: "fps",
					label: "FPS cap",
					initial: 0,
					choices: name === "noise" ? [0, 6, 12] : [0, 12, 20, 30, 60],
				},
				{
					key: "resolutionScale",
					label: "Resolution",
					initial: 1,
					choices: [1, 0.75, 0.5],
				},
				{ key: "paused", label: "Paused", initial: false },
			);
			if (name === "particle-field")
				fields.push({
					key: "count",
					label: "Particles",
					initial: 0,
					choices: [0, 64, 128, 240, 480],
				});
		}
		return {
			name,
			title,
			href,
			category: background
				? "Backgrounds"
				: index < 11
					? "Primitives"
					: index < 20
						? "Text"
						: "Interaction",
			fields,
		};
	},
);
