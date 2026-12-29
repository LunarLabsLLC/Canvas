"use client";

import { type ReactNode, useId, useSyncExternalStore } from "react";
import { Heading, type HeadingProps } from "../foundations/text.js";
import { usePageLocale } from "../internal/form/locale.js";
import { cx, type PartProps } from "../lib/props.js";

const words = {
	info: "Information",
	success: "Success",
	warning: "Warning",
	error: "Error",
};

export type TimelineStatus = keyof typeof words;

export interface TimelineItem {
	id: string;
	time: Date | number | string;
	title: ReactNode;
	description?: ReactNode;
	status?: TimelineStatus;
	marker?: ReactNode;
}

export type TimelineFormat =
	Intl.DateTimeFormatOptions | ((time: Date) => string);

export type TimelineProps = Omit<PartProps<"ol">, "children"> & {
	items: readonly TimelineItem[];
	groupByDay?: boolean;
	headingLevel?: HeadingProps["level"];
	dayFormat?: TimelineFormat;
	timeFormat?: TimelineFormat;
	locale?: string;
	timeZone?: string;
	labels?: Partial<typeof words>;
};

const listed = { role: "list" };
const fullDay: TimelineFormat = {
	weekday: "long",
	day: "numeric",
	month: "long",
	year: "numeric",
};

const usePageTimeZone = () =>
	useSyncExternalStore(
		() => () => {},
		() => Intl.DateTimeFormat().resolvedOptions().timeZone,
		() => "UTC",
	);

export function Timeline({
	items,
	groupByDay = true,
	headingLevel = 3,
	dayFormat = fullDay,
	timeFormat = groupByDay
		? { timeStyle: "short" }
		: { dateStyle: "medium", timeStyle: "short" },
	locale,
	timeZone,
	labels,
	className,
	...props
}: TimelineProps) {
	const id = useId();
	const pageLocale = usePageLocale();
	const pageTimeZone = usePageTimeZone();
	const formatter = (format: TimelineFormat) =>
		typeof format === "function"
			? format
			: new Intl.DateTimeFormat(locale ?? pageLocale, {
					timeZone: timeZone ?? pageTimeZone,
					...format,
				}).format;
	const timeOf = formatter(timeFormat);
	const names = { ...words, ...labels };

	const row = (item: TimelineItem) => {
		const { title, description, status, marker } = item;
		const at = new Date(item.time);
		return (
			<li key={item.id} className="cv-timeline-item">
				<span
					className={cx(
						"cv-timeline-marker",
						status && `cv-timeline-marker--${status}`,
					)}
					{...(status
						? { role: "img", "aria-label": names[status] }
						: { "aria-hidden": true })}
				>
					{marker ??
						(status && <span className={`cv-glyph cv-glyph--${status}`} />)}
				</span>
				<div className="cv-timeline-title">{title}</div>
				<time className="cv-timeline-time" dateTime={at.toISOString()}>
					{timeOf(at)}
				</time>
				{description && (
					<div className="cv-timeline-description">{description}</div>
				)}
			</li>
		);
	};

	const dayOf = formatter({ dateStyle: "medium" });
	const headingOf = formatter(dayFormat);
	const days = new Map<string, { heading: string; items: TimelineItem[] }>();
	for (const item of groupByDay ? items : []) {
		const at = new Date(item.time);
		const day = days.get(dayOf(at));
		if (day) day.items.push(item);
		else days.set(dayOf(at), { heading: headingOf(at), items: [item] });
	}

	return (
		<ol {...listed} {...props} className={cx("cv-timeline", className)}>
			{groupByDay
				? [...days.values()].map((day, index) => (
						<li key={day.items[0]?.id} className="cv-timeline-day">
							<Heading
								level={headingLevel}
								size="sm"
								id={`${id}-${index}`}
								className="cv-timeline-heading"
							>
								{day.heading}
							</Heading>
							<ol {...listed} aria-labelledby={`${id}-${index}`}>
								{day.items.map(row)}
							</ol>
						</li>
					))
				: items.map(row)}
		</ol>
	);
}
