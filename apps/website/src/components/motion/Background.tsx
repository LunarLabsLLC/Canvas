import {
	animatedGrid,
	aurora,
	fluid,
	geometricPattern,
	meshGradient,
	noise,
	particleField,
	shader,
} from "@lunarlabs/canvas-motion";
import { useLayoutEffect, useRef } from "react";
import type { Effect } from "../../lib/motion";

const renderers = {
	aurora,
	meshGradient,
	animatedGrid,
	particleField,
	noise,
	geometricPattern,
	fluid,
	shader,
};

interface Props {
	name: NonNullable<Effect["background"]>;
	speed: number;
	paused: boolean;
	fps?: number;
	resolutionScale: number;
	count?: number;
}

export default function Background({
	name,
	speed,
	paused,
	fps,
	resolutionScale,
	count,
}: Props) {
	const host = useRef<HTMLDivElement>(null);
	const player = useRef<ReturnType<typeof aurora>>(null);
	useLayoutEffect(() => {
		if (!host.current) return;
		const options = { speed, fps, resolutionScale, count };
		const stop = renderers[name](host.current, options);
		player.current = stop;
		return stop;
	}, [name, speed, fps, resolutionScale, count]);
	useLayoutEffect(() => {
		player.current?.setPaused(paused);
	});
	return (
		<div ref={host} className="motion-background">
			<strong className="motion-type">Canvas</strong>
		</div>
	);
}
