import { duration } from "../../../tokens/src/scale/motion.js";
import { animate } from "../primitives/animate.js";
import { type MotionConfig, motionSettings } from "../primitives/config.js";

const lagoon = [
	"light-dark(var(--cv-color-primary-900,#023F43),var(--cv-color-primary-200,#A3F4DF))",
	"light-dark(var(--cv-color-primary-600,#007B72),var(--cv-color-primary-400,#05D4B5))",
	"light-dark(var(--cv-color-primary-800,#025051),var(--cv-color-primary-300,#55E8C9))",
];

export function gradientText(
	element: HTMLElement,
	options: MotionConfig & {
		colors?: readonly string[];
		duration?: number;
	} = {},
) {
	const { quality, reduced } = motionSettings(element, options);
	const view = element.ownerDocument.defaultView;
	const palette = options.colors ?? lagoon;
	const background = `linear-gradient(105deg,${[...palette, ...palette].join(",")})`;
	if (
		!view?.CSS?.supports("background-image", background) ||
		view.matchMedia("(forced-colors: active)").matches
	)
		return () => {};
	const { style } = element;
	const { backgroundImage, backgroundClip, backgroundSize, color } = style;
	Object.assign(style, {
		backgroundImage: background,
		backgroundClip: "text",
		backgroundSize: "200% 100%",
		color: "transparent",
	});
	const animation =
		reduced || quality === "low"
			? undefined
			: animate(
					element,
					{ backgroundPosition: ["100% 0%", "0% 0%"] },
					{ duration: options.duration ?? duration.slower * 3, ...options },
				);
	return () => {
		animation?.cancel();
		Object.assign(style, {
			backgroundImage,
			backgroundClip,
			backgroundSize,
			color,
		});
	};
}
