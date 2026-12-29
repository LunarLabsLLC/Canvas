import { Button } from "@lunarlabs/canvas-ui/button";
import { Kbd } from "@lunarlabs/canvas-ui/kbd";

const sample = {
	title: "Try the type scale",
	phrase: "Design in detail",
	destination: "/docs/tokens/",
	sizes: ["Base", "XL", "4XL"],
};

export default function InstrumentHero({
	data = sample,
}: {
	data?: typeof sample;
}) {
	return (
		<section className="cb-section cb-hero-instrument">
			<div>
				<h1>{data.title}</h1>
				<p className="cb-lead">
					Use the arrow keys to compare Canvas text sizes at the same line
					length.
				</p>
				<Button render={<a href={data.destination} />}>View type tokens</Button>
			</div>
			<fieldset>
				<legend>Text size</legend>
				<div className="cb-choices">
					{data.sizes.map((size) => (
						<label key={size}>
							<input
								type="radio"
								name="specimen-size"
								value={size}
								defaultChecked={size === "4XL"}
							/>
							{size}
						</label>
					))}
					<Kbd>←</Kbd>
					<Kbd>→</Kbd>
				</div>
				<p>{data.phrase}</p>
				<code>
					font-size: var(--cv-text-<span>base</span>
					<span>xl</span>
					<span>4xl</span>);
				</code>
			</fieldset>
		</section>
	);
}
