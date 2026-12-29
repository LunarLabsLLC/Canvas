import { expect, type Page } from "@playwright/test";

interface ReactRoot {
	stateNode: { current: { memoizedState: { isDehydrated: boolean } } };
}

const waiting = (page: Page) =>
	page.locator("astro-island").evaluateAll(
		(islands) =>
			islands.filter((island) => {
				const key = Object.keys(island).find((name) =>
					name.startsWith("__reactContainer$"),
				);
				const root =
					key && (island as unknown as Record<string, ReactRoot>)[key];
				return !root || root.stateNode.current.memoizedState.isDehydrated;
			}).length,
	);

export async function hydrated(page: Page) {
	await expect.poll(() => waiting(page)).toBe(0);
}

export async function openLive(page: Page, path: string) {
	await page.goto(path);
	await hydrated(page);
}
