import { Button } from "@lunarlabs/canvas-ui/button";
import { Link } from "@lunarlabs/canvas-ui/link";

const sample = {
	headline: "Give your interface a type system.",
	summary:
		"Set a reading size, pair headings with body text, and carry the same scale from CSS to React.",
	start: "/docs/",
	reference: "/docs/tokens/",
};

export default function EditorialHero({
	data = sample,
}: {
	data?: typeof sample;
}) {
	return (
		<section className="cb-section cb-hero-editorial">
			<h1>{data.headline}</h1>
			<div>
				<div className="cb-actions">
					<Button size="lg" render={<a href={data.start} />}>
						Install Canvas
					</Button>
					<Link href={data.reference}>Explore tokens</Link>
				</div>
				<p className="cb-lead">{data.summary}</p>
			</div>
		</section>
	);
}
