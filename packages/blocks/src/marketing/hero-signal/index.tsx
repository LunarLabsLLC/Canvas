import { Button } from "@lunarlabs/canvas-ui/button";

const sample = {
	headline: "Make it yours.",
	description:
		"Switch the palette across every Canvas component with one theme.",
	href: "/docs/themes/",
};

export default function SignalHero({
	data = sample,
}: {
	data?: typeof sample;
}) {
	return (
		<section className="cb-section cb-hero-signal cb-signal cb-fold">
			<h1>{data.headline}</h1>
			<p className="cb-lead">{data.description}</p>
			<Button size="lg" render={<a href={data.href} />}>
				Browse themes
			</Button>
		</section>
	);
}
