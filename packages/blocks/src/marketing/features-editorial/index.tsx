import { Link } from "@lunarlabs/canvas-ui/link";

const sample = {
	title: "Inside Canvas",
	features: [
		{
			title: "Tokens",
			copy: "Share colour, spacing and type across frameworks.",
			href: "/docs/tokens/",
		},
		{
			title: "Icons",
			copy: "Choose a drawing style and copy the SVG.",
			href: "/icons/",
		},
		{
			title: "Motion",
			copy: "Tune the spring for a hover or a page transition.",
			href: "/motion/",
		},
	],
};

export default function EditorialFeatures({
	data = sample,
}: {
	data?: typeof sample;
}) {
	return (
		<section className="cb-section cb-features-editorial">
			<h2>{data.title}</h2>
			<dl>
				{data.features.map(({ title, copy, href }) => (
					<div key={href}>
						<dt>
							<Link href={href}>{title}</Link>
						</dt>
						<dd>{copy}</dd>
					</div>
				))}
			</dl>
		</section>
	);
}
