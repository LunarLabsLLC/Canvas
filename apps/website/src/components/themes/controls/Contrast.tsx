import {
	type ContrastResult,
	checkContrast,
	type Theme,
} from "@lunarlabs/canvas-themes";
import { Button } from "@lunarlabs/canvas-ui";
import { useState } from "react";
import { roleCss, themeLabel } from "../../../lib/themes/roles";
import { Group } from "./Controls";

export interface MeasuredTheme {
	theme: Theme;
	results: ContrastResult[];
}

export const measureThemes = (themes: Theme[]): MeasuredTheme[] =>
	themes.map((theme) => ({ theme, results: checkContrast(theme) }));

const LISTED = 6;

const roundedDown = (ratio: number) =>
	`${(Math.floor(ratio * 100) / 100).toFixed(2)}:1`;

const needs = ({ required, kind, passes, passesLargeText }: ContrastResult) => {
	if (required === 1) return "decorative, no minimum";
	const minimum = `needs ${required}:1`;
	return kind === "text" && !passes && passesLargeText
		? `${minimum}, fine for large text`
		: minimum;
};

function Pairs({
	pairs,
}: {
	pairs: { theme: Theme; result: ContrastResult }[];
}) {
	return (
		<ul className="theme-pairs">
			{pairs.map(({ theme, result }) => {
				const { foreground, background, page, ratio } = result;
				const ground = roleCss(theme, background);
				return (
					<li key={[theme.base, foreground, background, page].join()}>
						<span
							className="theme-sample"
							aria-hidden="true"
							style={{
								backgroundColor: roleCss(theme, page),
								backgroundImage: `linear-gradient(${ground}, ${ground})`,
							}}
						>
							<span style={{ backgroundColor: roleCss(theme, foreground) }} />
						</span>
						<span>
							{foreground} on {background}
							<small>
								{themeLabel(theme.base)}
								{page !== background && `, over ${page}`}
							</small>
						</span>
						<span>
							<strong>{roundedDown(ratio)}</strong>
							<small>{needs(result)}</small>
						</span>
					</li>
				);
			})}
		</ul>
	);
}

export function ContrastReport({
	measured,
	onFix,
}: {
	measured: MeasuredTheme[];
	onFix: () => void;
}) {
	const [expanded, setExpanded] = useState(false);
	const [open, setOpen] = useState(false);
	const all = measured.flatMap(({ theme, results }) =>
		results.map((result) => ({ theme, result })),
	);
	const failing = all.filter(({ result }) => !result.passes);
	const names = new Intl.ListFormat("en-GB").format(
		measured.map(({ theme }) => themeLabel(theme.base)),
	);
	return (
		<div id="contrast">
			<Group title="Contrast">
				<p role="status">
					{failing.length > 0
						? `${failing.length} of ${all.length} pairs are below WCAG 2.2.`
						: `All ${all.length} pairs pass WCAG 2.2 in ${names}.`}
				</p>
				{failing.length > 0 && (
					<>
						<Button onClick={onFix}>
							{failing.length === 1
								? "Fix 1 pair"
								: `Fix ${failing.length} pairs`}
						</Button>
						<Pairs pairs={expanded ? failing : failing.slice(0, LISTED)} />
						{failing.length > LISTED && (
							<Button
								variant="ghost"
								size="sm"
								aria-expanded={expanded}
								onClick={() => setExpanded(!expanded)}
							>
								{expanded ? "Show fewer" : `Show all ${failing.length}`}
							</Button>
						)}
					</>
				)}
				<details onToggle={(event) => setOpen(event.currentTarget.open)}>
					<summary>All measured pairs</summary>
					{open && <Pairs pairs={all} />}
				</details>
			</Group>
		</div>
	);
}
