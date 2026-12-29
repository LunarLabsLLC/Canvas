import { Button } from "@lunarlabs/canvas-ui/button";

const sample = {
	items: [
		{
			q: "Do I need React?",
			a: "Use Canvas CSS on its own for HTML pages. The React package adds interactive components.",
		},
		{
			q: "Where do the colours come from?",
			a: "Canvas tokens define a palette and name colours by their role, such as text, border or background.",
		},
		{
			q: "Can I change themes?",
			a: "Yes. Load the theme styles and choose a theme for the whole page or a smaller region.",
		},
	],
	href: "/docs/themes/",
};

export default function SignalFaq({ data = sample }: { data?: typeof sample }) {
	return (
		<section className="cb-section cb-faq-signal cb-signal">
			<h2>{data.items[0]?.q}</h2>
			<p className="cb-lead">{data.items[0]?.a}</p>
			<dl>
				{data.items.slice(1).map((item) => (
					<div key={item.q}>
						<dt>{item.q}</dt>
						<dd>{item.a}</dd>
					</div>
				))}
			</dl>
			<Button render={<a href={data.href} />}>Explore Canvas themes</Button>
		</section>
	);
}
