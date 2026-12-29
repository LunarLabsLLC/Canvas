import type { Effect } from "../motion";
import { backgroundProps } from "../motion/options";
import {
	copyNote,
	costNote,
	costRows,
	importNote,
	measureNote,
	mountNote,
	playbackNote,
} from "../motion/usage";
import { fence, table } from "./format";
import { cli, cliNote } from "./install";
import { propsTable } from "./react";

export const motionMarkdown = (page: Effect, code: string) =>
	[
		`# ${page.title}`,
		page.description,
		page.control.usage,
		"## Code",
		fence(page.background ? "ts" : "tsx", code),
		...(page.background
			? [
					mountNote,
					"## Options",
					propsTable(backgroundProps(page.effect)),
					playbackNote,
					"## Frame cost",
					costNote,
					table(["Quality", "Chromium", "Firefox"], costRows(page.effect)),
					measureNote(page.effect),
				]
			: []),
		"## Installation",
		fence("sh", cli(`motion/${page.effect}`)),
		cliNote,
		copyNote(page),
		importNote(page),
		"## Accessibility",
		...page.accessibility,
	].join("\n\n");
