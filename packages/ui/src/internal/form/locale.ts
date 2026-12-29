import { useSyncExternalStore } from "react";

export const usePageLocale = () =>
	useSyncExternalStore(
		() => () => {},
		() => document.documentElement.lang || navigator.language,
		() => "en",
	);
