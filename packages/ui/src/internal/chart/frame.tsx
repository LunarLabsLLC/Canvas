import { type ReactNode, useId } from "react";
import { Table, type TableProps } from "../../data/table.js";
import { IconButton } from "../../foundations/icon-button.js";
import { cx, type PartProps } from "../../lib/props.js";
import { visuallyHidden } from "../live/hidden.js";
import { type ChangeHandler, useControlled } from "../state/change.js";
import { vars } from "./vars.js";

export interface ChartKey {
	id: string;
	label: ReactNode;
	mark: "line" | "bar" | "limit" | "status";
	tone?: string | number;
}

export type ChartFrameProps = Omit<
	PartProps<"figure">,
	"children" | "title"
> & {
	title: ReactNode;
	description?: string;
	tableShown?: boolean;
	defaultTableShown?: boolean;
	onTableShownChange?: ChangeHandler<boolean, "toggle-press">;
};

export const Key = ({ mark, tone }: Pick<ChartKey, "mark" | "tone">) => (
	<span
		className="cv-chart-key"
		data-mark={mark}
		data-tone={tone}
		aria-hidden="true"
	/>
);

export function ChartFrame<Row>({
	title,
	description,
	tableShown,
	defaultTableShown = false,
	onTableShownChange,
	tableLabel,
	keys,
	table,
	children,
	className,
	...props
}: ChartFrameProps & {
	tableLabel: string;
	keys: readonly ChartKey[];
	table: Pick<TableProps<Row>, "columns" | "rows" | "getRowId" | "empty">;
	children(group: {
		role: string;
		"aria-labelledby": string;
		"aria-describedby": string;
	}): ReactNode;
}) {
	const id = useId();
	const [shown, show] = useControlled(
		tableShown,
		defaultTableShown,
		onTableShownChange,
	);
	const named = { "aria-labelledby": `${id}-title` };
	return (
		<figure {...named} {...props} className={cx("cv-chart", className)}>
			<figcaption className="cv-chart-header">
				<span id={`${id}-title`} className="cv-chart-title">
					{title}
				</span>
				<IconButton
					size="sm"
					aria-label={tableLabel}
					aria-pressed={shown}
					onClick={({ nativeEvent }) =>
						show(!shown, "toggle-press", nativeEvent)
					}
				>
					<span className="cv-glyph cv-glyph--table" aria-hidden="true" />
				</IconButton>
				{keys.length > 0 && (
					<ul className="cv-chart-legend" {...{ role: "list" }}>
						{keys.map(({ id: key, label, ...look }) => (
							<li key={key} suppressHydrationWarning>
								<Key {...look} />
								{label}
							</li>
						))}
					</ul>
				)}
			</figcaption>
			<p id={`${id}-summary`} style={visuallyHidden} suppressHydrationWarning>
				{description}
			</p>
			{shown ? (
				<Table {...named} {...table} />
			) : (
				children({
					role: "group",
					...named,
					"aria-describedby": `${id}-summary`,
				})
			)}
		</figure>
	);
}

export const ChartTip = ({
	at,
	side,
	title,
	children,
}: {
	at: number;
	side: "start" | "end";
	title: ReactNode;
	children: ReactNode;
}) => (
	<div
		className="cv-chart-tip"
		data-side={side}
		style={vars({ "--at": `${at}%` })}
		aria-hidden="true"
	>
		<div className="cv-chart-tip-body">
			<span className="cv-chart-tip-title">{title}</span>
			{children}
		</div>
	</div>
);
