import { Link } from "@lunarlabs/canvas-ui/link";

const sample = {
	title: "Canvas",
	byline: "A LunarLabs project",
	home: "/",
	resources: [
		{ name: "Icons", href: "/icons/" },
		{ name: "Motion", href: "/motion/" },
		{ name: "Themes", href: "/docs/themes/" },
	],
	docs: [
		{ name: "Installation", href: "/docs/" },
		{ name: "Tokens", href: "/docs/tokens/" },
		{ name: "Accessibility", href: "/docs/contributing/accessibility/" },
	],
};

export default function EditorialFooter({
	data = sample,
}: {
	data?: typeof sample;
}) {
	return (
		<footer className="cb-section cb-footer-editorial">
			<div>
				<p>{data.byline}</p>
				{[data.resources, data.docs].map((group) => (
					<ul key={group[0]?.href}>
						{group.map((item) => (
							<li key={item.href}>
								<Link href={item.href}>{item.name}</Link>
							</li>
						))}
					</ul>
				))}
			</div>
			<a href={data.home}>{data.title}</a>
		</footer>
	);
}
