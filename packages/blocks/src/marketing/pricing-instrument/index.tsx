import { Button } from "@lunarlabs/canvas-ui/button";

const sample = {
	plans: [
		{
			title: "Personal",
			monthly: "$6",
			annual: "$60",
			editors: "One editor",
			history: "Current version",
		},
		{
			title: "Studio",
			monthly: "$18",
			annual: "$180",
			editors: "Shared editing",
			history: "Full history",
		},
	],
	contact: "mailto:plans@example.com",
};

export default function InstrumentPricing({
	data = sample,
}: {
	data?: typeof sample;
}) {
	return (
		<section className="cb-section cb-pricing-instrument">
			<header>
				<div>
					<h2>Compare plans</h2>
					<p className="cb-sample">Sample prices in USD</p>
				</div>
				<label>
					<input type="checkbox" /> Annual billing
				</label>
			</header>
			<table aria-label="Plan comparison">
				<thead>
					<tr>
						<th scope="col">Plan</th>
						{data.plans.map((plan) => (
							<th key={plan.title} scope="col">
								{plan.title}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					<tr>
						<th scope="row">Price</th>
						{data.plans.map((plan) => (
							<td key={plan.title}>
								<span>
									<strong>{plan.monthly}</strong> / mo
								</span>
								<span>
									<strong>{plan.annual}</strong> / yr
								</span>
							</td>
						))}
					</tr>
					<tr>
						<th scope="row">Access</th>
						{data.plans.map((plan) => (
							<td key={plan.title}>{plan.editors}</td>
						))}
					</tr>
					<tr>
						<th scope="row">Versions</th>
						{data.plans.map((plan) => (
							<td key={plan.title}>{plan.history}</td>
						))}
					</tr>
				</tbody>
			</table>
			<Button render={<a href={data.contact} />}>Ask about a plan</Button>
		</section>
	);
}
