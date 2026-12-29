import { Badge } from "@lunarlabs/canvas-ui/badge";
import { Link } from "@lunarlabs/canvas-ui/link";

const sample = {
	title: "A project inbox",
	href: "/docs/react/badge/",
	rows: [
		{ name: "Align the mobile header", area: "Navigation", closed: false },
		{ name: "Check keyboard order", area: "Accessibility", closed: true },
		{ name: "Add the dark palette", area: "Themes", closed: false },
		{ name: "Export the wordmark", area: "Brand", closed: true },
	],
};

export default function InstrumentShowcase({
	data = sample,
}: {
	data?: typeof sample;
}) {
	return (
		<section className="cb-section cb-showcase-instrument">
			<div>
				<h2>{data.title}</h2>
				<p>Review open work or scan the full list in compact view.</p>
				<Link href={data.href}>Explore status badges</Link>
			</div>
			<article aria-label="Sample project inbox">
				<header>
					<strong>Sample tasks</strong>
					<label>
						<input type="checkbox" name="compact" /> Compact
					</label>
					<label>
						<input type="checkbox" name="open" /> Open only
					</label>
				</header>
				<ul>
					{data.rows.map((row) => (
						<li key={row.name} data-closed={row.closed}>
							<div>
								{row.name}
								<p>{row.area}</p>
							</div>
							<Badge tone={row.closed ? "neutral" : "success"}>
								{row.closed ? "Closed" : "Open"}
							</Badge>
						</li>
					))}
				</ul>
			</article>
		</section>
	);
}
