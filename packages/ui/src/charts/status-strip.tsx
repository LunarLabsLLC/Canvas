"use client";

import type { ReactNode } from "react";
import {
	ChartFrame,
	type ChartFrameProps,
	ChartTip,
	Key,
} from "../internal/chart/frame.js";
import { useInspect } from "../internal/chart/inspect.js";
import { cx } from "../lib/props.js";

const statuses = ["success", "warning", "error", "unknown"] as const;

export type StripStatus = (typeof statuses)[number];

export interface StatusStripItem {
	id: string;
	label: string;
	status: StripStatus;
	detail?: string;
}

const words = {
	table: "Show as table",
	period: "Period",
	status: "Status",
	detail: "Details",
	empty: "No data",
	success: "Operational",
	warning: "Degraded",
	error: "Outage",
	unknown: "No data",
	summary: (counts: readonly { label: string; count: number }[]) =>
		`${counts.map(({ label, count }) => `${label}: ${count}`).join(", ")}.`,
};

export type StatusStripProps = ChartFrameProps & {
	items: readonly StatusStripItem[];
	empty?: ReactNode;
	labels?: Partial<typeof words>;
};

export function StatusStrip({
	items,
	empty,
	labels,
	description,
	className,
	...props
}: StatusStripProps) {
	const text = { ...words, ...labels };
	const { active, stop, handlers } = useInspect(items.length, items.length - 1);
	const counts = statuses
		.map((status) => ({
			status,
			label: text[status],
			count: items.filter((item) => item.status === status).length,
		}))
		.filter(({ count }) => count > 0);
	const current = active === undefined ? undefined : items[active];
	const nothing = empty ?? text.empty;
	const last = items.length - 1;
	return (
		<ChartFrame
			{...props}
			className={cx("cv-status-strip", className)}
			description={description ?? text.summary(counts)}
			tableLabel={text.table}
			keys={counts.map(({ status, label }) => ({
				id: status,
				label,
				mark: "status",
				tone: status,
			}))}
			table={{
				rows: items,
				getRowId: ({ id }) => id,
				columns: [
					{ id: "label", header: text.period },
					{
						id: "status",
						header: text.status,
						cell: ({ status }) => text[status],
					},
					...(items.some(({ detail }) => detail)
						? [{ id: "detail", header: text.detail }]
						: []),
				],
				empty: nothing,
			}}
		>
			{(group) =>
				items.length === 0 ? (
					<div className="cv-chart-empty">{nothing}</div>
				) : (
					<>
						<div {...handlers} {...group} className="cv-status-strip-cells">
							{items.map(({ id, label, status, detail }, index) => (
								<div
									key={id}
									className="cv-status-strip-cell"
									role="img"
									aria-label={[label, text[status], detail]
										.filter(Boolean)
										.join(", ")}
									tabIndex={index === stop ? 0 : -1}
									data-index={index}
									data-tone={status}
									data-active={index === active ? "" : undefined}
								/>
							))}
							{current && active !== undefined && (
								<ChartTip
									at={((active + 0.5) / items.length) * 100}
									side={active > last / 2 ? "start" : "end"}
									title={current.label}
								>
									<span className="cv-chart-tip-row">
										<Key mark="status" tone={current.status} />
										<strong>{text[current.status]}</strong>
										{current.detail}
									</span>
								</ChartTip>
							)}
						</div>
						<div className="cv-chart-axis" aria-hidden="true">
							<span data-edge="start">{items[0]?.label}</span>
							{last > 0 && <span data-edge="end">{items[last]?.label}</span>}
						</div>
					</>
				)
			}
		</ChartFrame>
	);
}
