import { isValidElement, type ReactNode } from "react";
import { type ChangeDetails, createDetails } from "../state/change.js";

export type ToastType =
	"default" | "success" | "error" | "info" | "warning" | "loading";

export type ToastDismissReason =
	"timeout" | "close-press" | "swipe" | "escape-key" | "action" | "imperative";

export interface ToastAction {
	label: ReactNode;
	href?: string;
	dismiss?: boolean;
	onAction?: (event: Event) => unknown;
}

export interface ToastOptions {
	id?: string;
	title?: ReactNode;
	description?: ReactNode;
	type?: ToastType;
	duration?: number;
	priority?: "polite" | "assertive";
	action?: ToastAction;
	dismissible?: boolean;
	onDismiss?: (details: ChangeDetails<ToastDismissReason>) => void;
}

export interface Toast extends ToastOptions {
	id: string;
	type: ToastType;
	duration: number;
	priority: "polite" | "assertive";
	order: number;
	version: number;
}

export type ToastMessage = ReactNode | ToastOptions;
type Settled<Value> = ToastMessage | ((value: Value) => ToastMessage);

const optionsOf = (message: ToastMessage): ToastOptions =>
	typeof message === "object" &&
	message !== null &&
	!isValidElement(message) &&
	!(Symbol.iterator in message)
		? (message as ToastOptions)
		: { title: message as ReactNode };

export function createToaster({ duration = 5000 } = {}) {
	let queue: readonly Toast[] = [];
	let count = 0;
	const listeners = new Set<() => void>();

	const commit = (next: readonly Toast[]) => {
		queue = next;
		for (const listener of listeners) listener();
	};

	const complete = (
		options: ToastOptions,
		base: Pick<Toast, "id" | "order" | "version">,
	): Toast => {
		const { type = "default" } = options;
		return {
			...options,
			...base,
			type,
			duration:
				options.duration ??
				(type === "loading" ? Number.POSITIVE_INFINITY : duration),
			priority: options.priority ?? (type === "error" ? "assertive" : "polite"),
		};
	};

	const update = (id: string, message: ToastMessage) => {
		const known = queue.find((toast) => toast.id === id);
		if (!known) return false;
		const { duration: _, priority: __, ...rest } = known;
		const options = { ...optionsOf(message) };
		const next = complete(
			{
				...(options.type && options.type !== known.type ? rest : known),
				...options,
			},
			{ id, order: known.order, version: known.version + 1 },
		);
		commit(queue.map((toast) => (toast === known ? next : toast)));
		return true;
	};

	const show = (message: ToastMessage, extra?: ToastOptions) => {
		const options = { ...optionsOf(message), ...extra };
		const order = ++count;
		const { id = `toast-${order}` } = options;
		if (!update(id, options))
			commit([complete(options, { id, order, version: 0 }), ...queue]);
		return id;
	};

	const close = (id: string, reason: ToastDismissReason, event?: Event) => {
		const known = queue.find((toast) => toast.id === id);
		if (!known) return;
		const details = createDetails(reason, event);
		known.onDismiss?.(details);
		if (!details.canceled) commit(queue.filter((toast) => toast.id !== id));
	};

	const showAs =
		(type: ToastType) => (message: ToastMessage, options?: ToastOptions) =>
			show(message, { type, ...options });

	const promise = <Value>(
		work: Promise<Value> | (() => Promise<Value>),
		messages: {
			loading: ToastMessage;
			success?: Settled<Value>;
			error?: Settled<unknown>;
		},
		options?: ToastOptions,
	) => {
		const id = show(messages.loading, { type: "loading", ...options });
		const settle =
			<Result>(type: "success" | "error", message?: Settled<Result>) =>
			(result: Result) => {
				const text = typeof message === "function" ? message(result) : message;
				if (text === undefined) close(id, "imperative");
				else update(id, { type, ...optionsOf(text) });
			};
		(typeof work === "function" ? work() : work).then(
			settle("success", messages.success),
			settle("error", messages.error),
		);
		return id;
	};

	return Object.assign(show, {
		success: showAs("success"),
		error: showAs("error"),
		info: showAs("info"),
		warning: showAs("warning"),
		loading: showAs("loading"),
		promise,
		update,
		close,
		dismiss: (id?: string) => {
			for (const toast of id === undefined ? queue : [{ id }])
				close(toast.id, "imperative");
		},
		toasts: () => queue,
		subscribe: (listener: () => void) => {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
	});
}

export type ToastQueue = ReturnType<typeof createToaster>;
