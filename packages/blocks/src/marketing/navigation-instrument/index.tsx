import { Button } from "@lunarlabs/canvas-ui/button";
import { Link } from "@lunarlabs/canvas-ui/link";

const sample = {
	name: "Canvas",
	home: "/",
	links: [
		{ name: "Installation", href: "/docs/" },
		{ name: "Tokens", href: "/docs/tokens/" },
		{ name: "Accessibility", href: "/docs/contributing/accessibility/" },
	],
	code: "https://github.com/LunarLabsLLC/Canvas",
};

export default function InstrumentNavigation({
	data = sample,
}: {
	data?: typeof sample;
}) {
	return (
		<nav className="cb-section cb-navigation-instrument" aria-label="Product">
			<a href={data.home} className="cb-signature">
				{data.name}
			</a>
			<details>
				<summary>Docs</summary>
				<div>
					{data.links.map((link) => (
						<Link href={link.href} key={link.href}>
							{link.name}
						</Link>
					))}
				</div>
			</details>
			<Button variant="secondary" render={<a href={data.code} />}>
				GitHub
			</Button>
		</nav>
	);
}
