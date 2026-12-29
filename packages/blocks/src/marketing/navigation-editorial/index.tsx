import { Link } from "@lunarlabs/canvas-ui/link";

const sample = {
	name: "Canvas",
	home: "/",
	links: [
		{ name: "Icons", href: "/icons/" },
		{ name: "Motion", href: "/motion/" },
		{ name: "Themes", href: "/docs/themes/" },
	],
	guide: "/docs/",
};

export default function EditorialNavigation({
	data = sample,
}: {
	data?: typeof sample;
}) {
	return (
		<nav className="cb-section cb-navigation-editorial" aria-label="Main">
			<div>
				<a href={data.home}>{data.name}</a>
				<Link href={data.guide}>Installation guide</Link>
			</div>
			<ul>
				{data.links.map((link) => (
					<li key={link.href}>
						<a href={link.href}>{link.name}</a>
					</li>
				))}
			</ul>
		</nav>
	);
}
