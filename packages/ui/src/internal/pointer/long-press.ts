import {
	type PointerEvent,
	type TouchEvent,
	useEffect,
	useRef,
	useState,
} from "react";
import { useLatest } from "../state/latest.js";

const wait = 500;
const slop = 10;

export function useLongPress(
	onLongPress: (area: HTMLElement, press: globalThis.PointerEvent) => void,
) {
	const latest = useLatest(onLongPress);
	const press = useRef<globalThis.PointerEvent>(undefined);
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
	const handled = useRef(false);
	const [pressing, setPressing] = useState(false);
	useEffect(() => () => clearTimeout(timer.current), []);

	const stop = () => {
		clearTimeout(timer.current);
		press.current = undefined;
		setPressing(false);
	};
	return {
		stop,
		tookOver: () => {
			const taken = handled.current;
			handled.current = false;
			return taken;
		},
		area: {
			"data-pressing": pressing ? "" : undefined,
			onPointerDown: (event: PointerEvent<HTMLElement>) => {
				const { currentTarget, isPrimary, nativeEvent, pointerType } = event;
				stop();
				handled.current = false;
				if (pointerType === "mouse" || !isPrimary) return;
				press.current = nativeEvent;
				setPressing(true);
				timer.current = setTimeout(() => {
					stop();
					if (nativeEvent.defaultPrevented) return;
					handled.current = true;
					latest.current(currentTarget, nativeEvent);
				}, wait);
			},
			onPointerMove: ({ clientX, clientY }: PointerEvent) => {
				if (!press.current) return;
				const { clientX: x, clientY: y } = press.current;
				if (Math.hypot(clientX - x, clientY - y) > slop) stop();
			},
			onPointerUp: stop,
			onPointerCancel: stop,
			onTouchEnd: (event: TouchEvent) => {
				if (handled.current) event.preventDefault();
			},
		},
	};
}
