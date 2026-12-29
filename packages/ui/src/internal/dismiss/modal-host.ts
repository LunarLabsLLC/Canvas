import { useSyncExternalStore } from "react";

let hosts: readonly HTMLElement[] = [];
const listeners = new Set<() => void>();

function update(next: readonly HTMLElement[]) {
	hosts = next;
	for (const listener of listeners) listener();
}

export function addModalHost(host: HTMLElement) {
	update([...hosts, host]);
	return () => update(hosts.filter((other) => other !== host));
}

const subscribe = (listener: () => void) => {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
};

export const useModalHost = () =>
	useSyncExternalStore(
		subscribe,
		() => hosts.at(-1) ?? null,
		() => null,
	);
