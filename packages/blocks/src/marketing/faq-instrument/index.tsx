import { Link } from "@lunarlabs/canvas-ui/link";

const sample = {
	title: "Implementation questions",
	items: [
		{
			q: "How do I add a button?",
			code: "canvas add button",
			href: "/docs/react/button/",
			topic: "Button",
		},
		{
			q: "How do I install a table?",
			code: "canvas add table",
			href: "/docs/react/table/",
			topic: "Table",
		},
		{
			q: "How do I add a timeline?",
			code: "canvas add timeline",
			href: "/docs/react/timeline/",
			topic: "Timeline",
		},
	],
};

export default function InstrumentFaq({
	data = sample,
}: {
	data?: typeof sample;
}) {
	return (
		<section className="cb-section cb-faq-instrument">
			<h2>{data.title}</h2>
			{data.items.map((item, index) => (
				<details key={item.code} open={index === 0}>
					<summary>{item.q}</summary>
					<div>
						<code>{item.code}</code>
						<Link href={item.href}>{item.topic} reference</Link>
					</div>
				</details>
			))}
		</section>
	);
}
