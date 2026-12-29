import { Link } from "@lunarlabs/canvas-ui/link";

const sample = {
	title: "Lagoon",
	href: "/docs/tokens/",
	colors: [
		{ step: 200, hex: "#A3F4DF" },
		{ step: 300, hex: "#55E8C9" },
		{ step: 400, hex: "#05D4B5" },
		{ step: 500, hex: "#07AE99" },
		{ step: 600, hex: "#007B72" },
	],
};

export default function SignalShowcase({
	data = sample,
}: {
	data?: typeof sample;
}) {
	return (
		<section className="cb-section cb-showcase-signal cb-signal">
			<div>
				<h2>{data.title}</h2>
				<Link href={data.href}>Palette tokens</Link>
			</div>
			<dl>
				{data.colors.map(({ step, hex }) => (
					<div
						key={step}
						style={{ backgroundColor: `var(--cv-color-primary-${step})` }}
					>
						<dt>{step}</dt>
						<dd>
							<code>{hex}</code>
						</dd>
					</div>
				))}
			</dl>
		</section>
	);
}
