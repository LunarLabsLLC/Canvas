export function reply(status: "ready" | "error") {
	window.parent.postMessage(`studio:${status}`, location.origin);
}

export function listen(receive: (encoded: string) => void) {
	const accept = (event: MessageEvent) => {
		if (
			event.source === window.parent &&
			event.origin === location.origin &&
			typeof event.data === "string"
		)
			receive(event.data);
	};
	window.addEventListener("message", accept);
	return () => window.removeEventListener("message", accept);
}
