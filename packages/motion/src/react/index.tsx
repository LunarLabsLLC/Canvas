"use client";
import { type ReactNode, type RefObject, useLayoutEffect } from "react";
import type { MotionConfig as Settings } from "../primitives/config.js";

export { Presence, type PresenceProps } from "./presence.js";

export function MotionConfig({
	children,
	quality,
	reducedMotion,
}: Settings & { children: ReactNode }) {
	return (
		<div
			style={{ display: "contents" }}
			data-motion-quality={quality}
			data-motion-reduced={reducedMotion}
		>
			{children}
		</div>
	);
}

export function useMotion<T extends Element>(
	ref: RefObject<T | null>,
	effect: (element: T) => undefined | (() => void),
) {
	useLayoutEffect(() => {
		if (ref.current) return effect(ref.current);
	}, [ref, effect]);
}
