import { charts } from "./charts";
import { data } from "./data";
import { dates } from "./dates";
import { forms } from "./forms";
import { foundations } from "./foundations";
import { layout } from "./layout";
import { navigation } from "./navigation";
import { overlays } from "./overlays";

export const examples = [
	...foundations,
	...forms,
	...dates,
	...navigation,
	...data,
	...charts,
	...overlays,
	...layout,
].map((example) => {
	const slug = example.title.toLowerCase().replaceAll(" ", "-");
	return {
		...example,
		classes: example.classes ?? [`cv-${slug}`],
		href: `/docs/css/${slug}/`,
	};
});

export type Example = (typeof examples)[number];
