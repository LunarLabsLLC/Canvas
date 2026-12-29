import { Button } from "@lunarlabs/canvas-ui/button";
import { Link } from "@lunarlabs/canvas-ui/link";

const sample = {
	title: "Colour that travels",
	copy: "Choose a theme once and carry it from a single button to a complete page.",
	href: "/docs/themes/",
	links: [
		{ title: "Start with the palette", href: "/docs/tokens/" },
		{ title: "See it on a button", href: "/docs/react/button/" },
	],
};

export default function SignalFeatures({
	data = sample,
}: {
	data?: typeof sample;
}) {
	return (
		<section className="cb-section cb-features-signal cb-signal cb-fold">
			<h2>{data.title}</h2>
			<p className="cb-lead">{data.copy}</p>
			<Button render={<a href={data.href} />}>Compare themes</Button>
			<div>
				{data.links.map((link) => (
					<Link key={link.href} href={link.href}>
						{link.title}
					</Link>
				))}
			</div>
		</section>
	);
}
