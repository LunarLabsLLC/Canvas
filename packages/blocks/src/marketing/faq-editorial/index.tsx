import { Link } from "@lunarlabs/canvas-ui/link";

const sample = {
	title: "Common questions",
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
	href: "/docs/",
};

export default function EditorialFaq({
	data = sample,
}: {
	data?: typeof sample;
}) {
	return (
		<section className="cb-section cb-faq-editorial">
			<div>
				<h2>{data.title}</h2>
				<Link href={data.href}>Read the installation guide</Link>
			</div>
			<div>
				{data.items.map((item) => (
					<details key={item.q}>
						<summary>{item.q}</summary>
						<p>{item.a}</p>
					</details>
				))}
			</div>
		</section>
	);
}
