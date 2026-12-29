import type { Frame, Page } from "@playwright/test";
import axe, { type AxeResults } from "axe-core";

export async function violations(page: Frame | Page, ...within: string[]) {
	const loaded = await page.evaluate(async () => {
		await new Promise((settled) =>
			requestAnimationFrame(() => requestAnimationFrame(settled)),
		);
		await Promise.allSettled(
			document
				.getAnimations()
				.filter(
					({ effect, playState, timeline }) =>
						playState === "running" &&
						timeline === document.timeline &&
						effect instanceof KeyframeEffect &&
						effect.target?.checkVisibility() &&
						effect.getComputedTiming().iterations !== Number.POSITIVE_INFINITY,
				)
				.map(({ finished }) => finished),
		);
		return "axe" in window;
	});
	if (!loaded) await page.evaluate(axe.source);
	const scope = JSON.stringify(within.length > 0 ? within : ["html"]);
	const results = await page.evaluate<AxeResults>(
		`axe.run(${scope}, { iframes: false, resultTypes: ["violations"] })`,
	);
	return results.violations.flatMap(({ id, nodes }) =>
		nodes.map(
			({ target, failureSummary }) =>
				`${id} at ${target.join(" ")}\n${failureSummary}`,
		),
	);
}
