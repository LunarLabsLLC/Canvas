import { Link } from "@lunarlabs/canvas-ui/link";

const sample = {
	headline: "Aa",
	title: "Manrope & Inter",
	text: "The last tram leaves the quay at dusk. Across the river, the windows of the old print shop begin to glow.",
	href: "/docs/tokens/",
};

export default function EditorialShowcase({
	data = sample,
}: {
	data?: typeof sample;
}) {
	return (
		<section className="cb-section cb-showcase-editorial">
			<figure>
				<span aria-hidden="true">{data.headline}</span>
				<figcaption>Manrope · ExtraBold</figcaption>
			</figure>
			<div>
				<h2>{data.title}</h2>
				<figure>
					<blockquote>{data.text}</blockquote>
					<figcaption>Inter · Regular · Sample text</figcaption>
				</figure>
				<Link href={data.href}>See the type scale</Link>
			</div>
		</section>
	);
}
