export interface MotionConfig {
	quality?: "low" | "medium" | "high";
	reducedMotion?: "system" | "always" | "never";
}

const defaults: Required<MotionConfig> = {
	quality: "high",
	reducedMotion: "system",
};
const subscribers = new Set<() => void>();

export function configureMotion(settings: MotionConfig) {
	Object.assign(defaults, settings);
	for (const update of subscribers) update();
}

export function motionSettings(
	element?: Element | null,
	config: MotionConfig = {},
) {
	const selected =
		config.quality ??
		element?.closest<HTMLElement>("[data-motion-quality]")?.dataset
			.motionQuality ??
		defaults.quality;
	const quality =
		selected === "low" || selected === "medium" ? selected : "high";
	const preference =
		config.reducedMotion ??
		element?.closest<HTMLElement>("[data-motion-reduced]")?.dataset
			.motionReduced ??
		defaults.reducedMotion;
	const reduced =
		preference === "always" ||
		(preference === "system" &&
			!!(element?.ownerDocument.defaultView ?? globalThis).matchMedia?.(
				"(prefers-reduced-motion: reduce)",
			).matches);
	return {
		quality,
		reduced,
		fps: quality === "low" ? 20 : quality === "medium" ? 30 : 60,
	} as const;
}

type Listener = (visible: boolean, reduced: boolean) => void;
function viewport(doc: Document) {
	const elements = new Map<
		Element,
		{ visible: boolean; listeners: Set<() => void> }
	>();
	const view = doc.defaultView;
	const media = view?.matchMedia?.("(prefers-reduced-motion: reduce)");
	function update() {
		for (const group of elements.values())
			for (const notify of group.listeners) notify();
	}
	const observer =
		view?.IntersectionObserver &&
		new view.IntersectionObserver((entries) => {
			for (const { target, isIntersecting } of entries) {
				const group = elements.get(target);
				if (!group) continue;
				group.visible = isIntersecting;
				for (const notify of group.listeners) notify();
			}
		});
	doc.addEventListener("visibilitychange", update);
	media?.addEventListener("change", update);
	subscribers.add(update);
	return (
		element: Element,
		settings: MotionConfig,
		listener: Listener,
		defer: boolean,
	) => {
		const group = elements.get(element) ?? {
			visible: !observer || !defer,
			listeners: new Set<() => void>(),
		};
		const notify = () =>
			listener(
				group.visible && !doc.hidden,
				motionSettings(element, settings).reduced,
			);
		if (!elements.has(element)) observer?.observe(element);
		group.listeners.add(notify);
		elements.set(element, group);
		notify();
		return () => {
			if (!group.listeners.delete(notify)) return;
			if (!group.listeners.size) {
				elements.delete(element);
				observer?.unobserve(element);
			}
			if (!elements.size) {
				doc.removeEventListener("visibilitychange", update);
				media?.removeEventListener("change", update);
				subscribers.delete(update);
				monitors.delete(doc);
			}
		};
	};
}
const monitors = new WeakMap<Document, ReturnType<typeof viewport>>();

export function observeMotion(
	element: Element,
	settings: MotionConfig,
	listener: Listener,
	defer = false,
) {
	const doc = element.ownerDocument;
	const monitor = monitors.get(doc) ?? viewport(doc);
	monitors.set(doc, monitor);
	return monitor(element, settings, listener, defer);
}
