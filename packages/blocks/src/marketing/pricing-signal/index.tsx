import { Button } from "@lunarlabs/canvas-ui/button";

const sample = {
	title: "Type in practice",
	price: "$48",
	note: "Sample workshop · USD per seat",
	contact: "mailto:studio@example.com?subject=Workshop",
	agenda: [
		"Build a reading scale",
		"Set responsive headings",
		"Check contrast in both themes",
	],
};

export default function SignalPricing({
	data = sample,
}: {
	data?: typeof sample;
}) {
	return (
		<section className="cb-section cb-pricing-signal cb-signal">
			<div>
				<h2>{data.title}</h2>
				<ul>
					{data.agenda.map((item) => (
						<li key={item}>{item}</li>
					))}
				</ul>
			</div>
			<aside aria-label="Workshop booking">
				<p>{data.note}</p>
				<strong>{data.price}</strong>
				<Button size="lg" render={<a href={data.contact} />}>
					Request a seat
				</Button>
			</aside>
		</section>
	);
}
