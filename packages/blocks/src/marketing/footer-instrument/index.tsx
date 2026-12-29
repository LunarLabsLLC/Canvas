import { Link } from "@lunarlabs/canvas-ui/link";

const sample = {
	repository: "https://github.com/LunarLabsLLC/Canvas",
	links: [
		{ name: "Issues", href: "https://github.com/LunarLabsLLC/Canvas/issues" },
		{
			name: "Releases",
			href: "https://github.com/LunarLabsLLC/Canvas/releases",
		},
		{
			name: "License",
			href: "https://github.com/LunarLabsLLC/Canvas/blob/main/LICENSE",
		},
	],
};

export default function InstrumentFooter({
	data = sample,
}: {
	data?: typeof sample;
}) {
	return (
		<footer className="cb-section cb-footer-instrument">
			<nav aria-label="Project resources">
				<Link href={data.repository}>Canvas on GitHub</Link>
				{data.links.map((item) => (
					<a key={item.href} href={item.href}>
						{item.name}
					</a>
				))}
			</nav>
			<details>
				<summary>Clone repository</summary>
				<code>git clone {data.repository}.git</code>
			</details>
		</footer>
	);
}
