import { ChevronDown, Search } from "@lunarlabs/canvas-icons/react";
import { presets } from "@lunarlabs/canvas-themes";
import { palette } from "@lunarlabs/canvas-tokens";
import { SearchInput } from "@lunarlabs/canvas-ui";
import { lazy, Suspense, useState } from "react";
import { search } from "../../../website/src/lib/icons/search";
import { themeLabel } from "../../../website/src/lib/themes/roles";
import { catalog, type Tool } from "../config/catalog";

const Icon = lazy(async () => {
	const { load } = await import("../../../website/src/lib/icons/styles");
	await load("linear");
	return import("./Thumbnail");
});
const order = [
	"foundations",
	"forms",
	"dates",
	"navigation",
	"overlays",
	"data",
	"charts",
];

export default function Library({
	tool,
	name,
	choose,
}: {
	tool: Tool;
	name: string;
	choose: (name: string) => void;
}) {
	const [filter, setFilter] = useState("");
	const query = filter.trim().toLowerCase();
	const matches = tool === "Icons" ? new Set<string>(search(filter, "")) : null;
	const items = catalog[tool].filter((item) =>
		matches
			? matches.has(item.name)
			: `${item.title} ${item.category} ${item.name}`
					.toLowerCase()
					.includes(query),
	);
	const groups = Object.entries(Object.groupBy(items, (item) => item.category));
	if (tool === "Components")
		groups.sort(([a], [b]) => order.indexOf(a) - order.indexOf(b));
	return (
		<aside aria-label="Library" className="library">
			<div className="filter">
				<SearchInput
					aria-label={`Search ${tool.toLowerCase()}`}
					placeholder={`Search ${tool.toLowerCase()}`}
					value={filter}
					onValueChange={setFilter}
				/>
			</div>
			<div className="items">
				{!items.length && <p>No matches for “{filter}”</p>}
				{groups.map(([category, group]) => (
					<details key={category} open>
						<summary>
							<ChevronDown size={16} />
							{themeLabel(category)}
							<span>{group?.length}</span>
						</summary>
						{group?.map((item) => (
							<button
								type="button"
								key={item.name}
								aria-current={item.name === name ? "true" : undefined}
								onClick={() => choose(item.name)}
							>
								{tool === "Icons" && (
									<Suspense fallback={<Search size={16} />}>
										<Icon name={item.name} />
									</Suspense>
								)}
								{tool === "Themes" && (
									<span
										className="theme-dot"
										style={{
											background:
												presets.find((preset) => preset.name === item.name)
													?.accent ?? palette.primary[600].hex,
										}}
									/>
								)}
								{item.title}
							</button>
						))}
					</details>
				))}
			</div>
		</aside>
	);
}
