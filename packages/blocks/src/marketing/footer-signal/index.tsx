import { Button } from "@lunarlabs/canvas-ui/button";

const sample = {
	title: "Build with Canvas",
	cta: "/docs/",
	links: [
		{ name: "LunarLabs", href: "https://github.com/LunarLabsLLC" },
		{ name: "Source", href: "https://github.com/LunarLabsLLC/Canvas" },
		{
			name: "License",
			href: "https://github.com/LunarLabsLLC/Canvas/blob/main/LICENSE",
		},
	],
};

export default function SignalFooter({
	data = sample,
}: {
	data?: typeof sample;
}) {
	return (
		<footer className="cb-section cb-footer-signal cb-signal cb-fold">
			<h2>{data.title}</h2>
			<Button size="lg" render={<a href={data.cta} />}>
				Start with the guide
			</Button>
			<nav aria-label="Project">
				{data.links.map((item) => (
					<a key={item.href} href={item.href}>
						{item.name}
					</a>
				))}
			</nav>
		</footer>
	);
}
