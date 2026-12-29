import { Kbd } from "@lunarlabs/canvas-ui/kbd";
import { Link } from "@lunarlabs/canvas-ui/link";

const sample = {
	title: "Keyboard controls",
	keys: [
		{
			key: "Tab",
			action: "Move to a link",
			description: "Jump between interactive elements.",
			href: "/docs/react/link/",
		},
		{
			key: "Space",
			action: "Toggle a setting",
			description: "Switch a checkbox on or off.",
			href: "/docs/react/checkbox/",
		},
		{
			key: "Enter",
			action: "Read more",
			description: "Expand a disclosure to find its contents.",
			href: "/docs/contributing/accessibility/",
		},
	],
};

export default function InstrumentFeatures({
	data = sample,
}: {
	data?: typeof sample;
}) {
	return (
		<section className="cb-section cb-features-instrument">
			<h2>{data.title}</h2>
			<ul>
				{data.keys.map((item) => (
					<li key={item.key}>
						<Kbd>{item.key}</Kbd>
						<div>
							<h3>{item.action}</h3>
							<p>{item.description}</p>
						</div>
						{item.key === "Tab" ? (
							<Link href={item.href}>Link reference</Link>
						) : item.key === "Space" ? (
							<label>
								<input type="checkbox" defaultChecked /> Email alerts
							</label>
						) : (
							<details>
								<summary>Accessibility</summary>
								<Link href={item.href}>Read the baseline</Link>
							</details>
						)}
					</li>
				))}
			</ul>
		</section>
	);
}
