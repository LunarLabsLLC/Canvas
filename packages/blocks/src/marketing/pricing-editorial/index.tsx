import { Link } from "@lunarlabs/canvas-ui/link";

const sample = {
	title: "Choose an edition",
	plans: [
		{
			title: "Reader",
			price: "Free",
			copy: "The weekly letter and the public issue archive.",
			link: "mailto:editions@example.com?subject=Reader",
		},
		{
			title: "Member",
			price: "$8",
			copy: "Every issue, plus print-ready workshop sheets.",
			link: "mailto:editions@example.com?subject=Member",
		},
	],
};

export default function EditorialPricing({
	data = sample,
}: {
	data?: typeof sample;
}) {
	return (
		<section className="cb-section cb-pricing-editorial">
			<h2>{data.title}</h2>
			<p className="cb-sample">Sample subscriptions · Monthly, USD</p>
			<ul>
				{data.plans.map((plan) => (
					<li key={plan.title}>
						<h3>{plan.title}</h3>
						<p>{plan.copy}</p>
						<strong>{plan.price}</strong>
						<Link href={plan.link}>Request {plan.title}</Link>
					</li>
				))}
			</ul>
		</section>
	);
}
