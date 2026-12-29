import "../config/motion";
import { Scene } from "../../../website/src/components/motion/Demo";
import { effects } from "../../../website/src/lib/motion";
import { mount } from "./frame/render";

mount(({ name, values }) => {
	const effect = effects.find((entry) => entry.effect === name);
	return (
		effect && (
			<div className="motion-demo" data-background={effect.background}>
				<Scene
					page={effect}
					quality={values.quality as "low" | "medium" | "high"}
					value={values.value as string | number}
					reduced={!!values.reduced}
					paused={!!values.paused}
					scale={Number(values.resolutionScale ?? 1)}
					fps={Number(values.fps)}
					count={Number(values.count)}
				/>
			</div>
		)
	);
});
