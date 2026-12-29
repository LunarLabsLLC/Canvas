import { Button } from "@lunarlabs/canvas-ui/button";

const sample = {
	name: "Canvas",
	home: "/",
	links: [
		{ name: "Icons", href: "/icons/" },
		{ name: "Motion", href: "/motion/" },
		{ name: "Themes", href: "/docs/themes/" },
	],
	href: "/docs/",
};

export default function SignalNavigation({
	data = sample,
}: {
	data?: typeof sample;
}) {
	return (
		<nav
			className="cb-section cb-navigation-signal cb-signal"
			aria-label="Main"
		>
			<a className="cb-signature" href={data.home}>
				{data.name}
			</a>
			<ul>
				{data.links.map((link) => (
					<li key={link.href}>
						<a href={link.href}>{link.name}</a>
					</li>
				))}
			</ul>
			<Button render={<a href={data.href} />}>Install</Button>
		</nav>
	);
}
