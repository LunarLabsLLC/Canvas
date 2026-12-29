import { charts } from "./charts";
import { data } from "./data";
import { dates } from "./dates";
import type { Docs } from "./entry";
import { forms } from "./forms";
import { foundations } from "./foundations";
import { navigation } from "./navigation";
import { overlays } from "./overlays";

export const docs: Record<string, Docs> = {
	...dates,
	...foundations,
	...forms,
	...navigation,
	...overlays,
	...data,
	...charts,
};
