import { useEffect, useRef } from "react";
import { useLatest } from "../state/latest.js";

const longest = 2 ** 31 - 1;

export function Countdown({
	duration,
	paused,
	onEnd,
}: {
	duration: number;
	paused: boolean;
	onEnd: () => void;
}) {
	const finish = useLatest(onEnd);
	const left = useRef(duration);
	useEffect(() => {
		if (paused || left.current > longest) return;
		const started = performance.now();
		const timer = setTimeout(() => finish.current(), left.current);
		return () => {
			clearTimeout(timer);
			left.current -= performance.now() - started;
		};
	}, [paused, finish]);
	return null;
}
