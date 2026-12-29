import { data } from "./data";
import type { Docs } from "./entry";
import { forms } from "./forms";
import { foundations } from "./foundations";
import { navigation } from "./navigation";
import { overlays } from "./overlays";

export const docs: Record<string, Docs> = {
	...foundations,
	...forms,
	...navigation,
	...overlays,
	...data,
};
