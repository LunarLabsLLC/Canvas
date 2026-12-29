"use client";
import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { duration } from "../../../tokens/src/scale/motion.js";
import { animate, type MotionOptions } from "../primitives/animate.js";
import { observeMotion } from "../primitives/config.js";

export interface PresenceProps extends MotionOptions {
	show: boolean;
	children: ReactNode;
	enter?: Keyframe[];
	exit?: Keyframe[];
}
const entrance = [
	{ opacity: 0, translate: "0 8px" },
	{ opacity: 1, translate: "none" },
];
const departure = [...entrance].reverse();

export function Presence({
	show,
	children,
	enter = entrance,
	exit = departure,
	...options
}: PresenceProps) {
	const ref = useRef<HTMLDivElement>(null);
	const [mounted, setMounted] = useState(show);
	if (show && !mounted) setMounted(true);
	const latest = useRef({ enter, exit, options });
	useLayoutEffect(() => {
		latest.current = { enter, exit, options };
	});
	useLayoutEffect(() => {
		const element = ref.current;
		if (!mounted || !element) return;
		const current = latest.current;
		const animation = animate(element, show ? current.enter : current.exit, {
			duration: show ? duration.slow : duration.fast,
			...current.options,
			fill: "both",
		});
		let active = true;
		const stop =
			!show && animation
				? observeMotion(element, current.options, (visible) => {
						if (!visible) animation.finish();
					})
				: undefined;
		const done = () => {
			if (!active) return;
			if (!show) setMounted(false);
			else animation?.cancel();
		};
		if (animation) animation.finished.then(done, done);
		else done();
		return () => {
			active = false;
			stop?.();
			animation?.cancel();
		};
	}, [show, mounted]);
	return mounted ? (
		<div ref={ref} inert={!show}>
			{children}
		</div>
	) : null;
}
