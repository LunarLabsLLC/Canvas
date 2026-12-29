"use client";

import {
	type KeyboardEvent,
	type MouseEvent,
	type PointerEvent,
	useId,
	useLayoutEffect,
	useRef,
	useState,
	useSyncExternalStore,
} from "react";
import { IconButton } from "../foundations/icon-button.js";
import {
	addDays,
	addMonths,
	clampDate,
	type DateRange,
	daysBetween,
	sortDates,
	today,
	weekdayOf,
	weeksOf,
} from "../internal/date/iso.js";
import { dateNames, weekStartOf } from "../internal/date/names.js";
import { isRtl } from "../internal/focus/roving.js";
import { useDraft } from "../internal/form/draft.js";
import { useFormEvent } from "../internal/form/events.js";
import { useFieldControl, useFieldGroup } from "../internal/form/field.js";
import { HiddenValues } from "../internal/form/hidden-values.js";
import { usePageLocale } from "../internal/form/locale.js";
import { mergeRefs } from "../internal/render/render-element.js";
import { type ChangeHandler, useControlled } from "../internal/state/change.js";
import { cx, type PartProps } from "../lib/props.js";

export type { DateRange } from "../internal/date/iso.js";

interface CalendarValues {
	single: string | null;
	range: DateRange | null;
	multiple: string[];
}

export type CalendarMode = keyof CalendarValues;

export interface CalendarRules {
	min?: string;
	max?: string;
	isDateDisabled?: (date: string) => boolean;
	locale?: string;
	weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
	previousLabel?: string;
	nextLabel?: string;
}

export type CalendarProps<Mode extends CalendarMode = "single"> = Omit<
	PartProps<"div">,
	"children" | "defaultValue"
> &
	CalendarRules & {
		mode?: Mode;
		value?: CalendarValues[Mode];
		defaultValue?: CalendarValues[Mode];
		onValueChange?: ChangeHandler<CalendarValues[Mode], "date-press" | "reset">;
		defaultMonth?: string;
		disabled?: boolean;
		readOnly?: boolean;
		name?: string;
		form?: string;
	};

const empty: CalendarValues = { single: null, range: null, multiple: [] };

type AnyValue = CalendarValues[CalendarMode];

const datesIn = (value: AnyValue): string[] => {
	if (Array.isArray(value)) return value;
	if (typeof value === "string") return [value];
	return value ? [value.start, value.end] : [];
};

const rangePart = (date: string, range?: DateRange) => {
	if (!range || range.start === range.end) return;
	if (date === range.start) return "start";
	if (date === range.end) return "end";
	return date > range.start && date < range.end ? "between" : undefined;
};

const useToday = () =>
	useSyncExternalStore(
		() => () => {},
		today,
		() => undefined,
	);

export function Calendar<Mode extends CalendarMode = "single">({
	mode: ownMode,
	value: controlled,
	defaultValue: ownDefault,
	onValueChange,
	defaultMonth,
	min = "0001-01-01",
	max = "9999-12-31",
	isDateDisabled,
	locale: ownLocale,
	weekStart,
	previousLabel = "Previous month",
	nextLabel = "Next month",
	disabled: ownDisabled,
	readOnly = false,
	name: ownName,
	form,
	className,
	ref,
	...props
}: CalendarProps<Mode>) {
	const root = useRef<HTMLDivElement>(null);
	const moved = useRef(false);
	const title = useId();
	const pageLocale = usePageLocale();
	const locale = ownLocale ?? pageLocale;
	const now = useToday();
	const mode = ownMode ?? ("single" as Mode);
	const defaultValue = ownDefault ?? empty[mode];
	const [value, change] = useControlled(
		controlled,
		defaultValue,
		onValueChange,
	);
	const chosen = datesIn(value as AnyValue);
	const [draft, setCursor] = useDraft(chosen.join());
	const [anchor, setAnchor] = useState<string>();
	const [hovered, setHovered] = useState<string>();
	const {
		name,
		disabled,
		"aria-describedby": describedBy,
	} = useFieldControl({ ...props, name: ownName, disabled: ownDisabled }, true);
	const labelledBy = useFieldGroup(props);
	const wanted = chosen[0] ?? (defaultMonth ? `${defaultMonth}-01` : now);
	const cursor = draft ?? (wanted && clampDate(wanted, min, max));

	useFormEvent("reset", root, (event) => {
		setCursor(undefined);
		setAnchor(undefined);
		change(defaultValue, "reset", event);
	});
	useLayoutEffect(() => {
		if (!moved.current) return;
		moved.current = false;
		root.current?.querySelector<HTMLElement>('td[tabindex="0"]')?.focus();
	});

	const outside = (date: string) => date < min || date > max;
	const unavailable = (date: string) => isDateDisabled?.(date) === true;
	const blocked = (date: string) => outside(date) || unavailable(date);
	const set = (next: AnyValue, date: string, event: Event) => {
		const kept = change(next as CalendarValues[Mode], "date-press", event);
		setCursor(date, kept ? datesIn(next).join() : undefined);
	};
	const press = (date: string, event: Event) => {
		if (disabled || outside(date)) return;
		if (blocked(date) || readOnly) return setCursor(date);
		if (mode === "single") return set(date, date, event);
		if (mode === "multiple") {
			const others = chosen.filter((other) => other !== date);
			const added = others.length === chosen.length;
			return set(added ? [...others, date].sort() : others, date, event);
		}
		const range = anchor && sortDates(anchor, date);
		if (!range || daysBetween(range.start, range.end).some(unavailable)) {
			setAnchor(date);
			return setCursor(date);
		}
		setAnchor(undefined);
		set(range, date, event);
	};

	const named = props["aria-label"] || labelledBy;
	const own = {
		...props,
		...(named && { role: "group", "aria-disabled": disabled }),
		"aria-labelledby": labelledBy,
		"aria-describedby": describedBy,
		ref: mergeRefs(root, ref),
		className: cx("cv-calendar", className),
	};
	if (!cursor) return <div {...own} aria-busy="true" />;

	const names = dateNames(locale);
	const weeks = weeksOf(
		cursor.slice(0, 7),
		(weekStart ?? weekStartOf(locale)) % 7,
	);
	const headings = weeks[1] as string[];
	const wide = headings.some((date) => names.shortWeekday(date).length > 5);
	const shown =
		mode === "range" && anchor
			? sortDates(anchor, hovered ?? cursor)
			: mode === "range" && chosen.length > 0
				? { start: chosen[0] as string, end: chosen[1] as string }
				: undefined;
	const isSelected = (date: string) =>
		shown ? date >= shown.start && date <= shown.end : chosen.includes(date);

	const turn = (months: number) => {
		setCursor(clampDate(addMonths(cursor, months), min, max));
		setHovered(undefined);
	};
	const onKeyDown = (event: KeyboardEvent) => {
		const { key, shiftKey } = event;
		if (event.altKey || event.ctrlKey || event.metaKey) return;
		if (key === "Enter" || key === " ") {
			event.preventDefault();
			return (event.target as HTMLElement).click();
		}
		const forward = isRtl(event.currentTarget) ? -1 : 1;
		const column = (weekdayOf(cursor) - weekdayOf(headings[0] ?? "") + 7) % 7;
		const months = shiftKey ? 12 : 1;
		const moves: Record<string, () => string> = {
			ArrowLeft: () => addDays(cursor, -forward),
			ArrowRight: () => addDays(cursor, forward),
			ArrowUp: () => addDays(cursor, -7),
			ArrowDown: () => addDays(cursor, 7),
			Home: () => addDays(cursor, -column),
			End: () => addDays(cursor, 6 - column),
			PageUp: () => addMonths(cursor, -months),
			PageDown: () => addMonths(cursor, months),
		};
		const next = moves[key]?.();
		if (!next) return;
		event.preventDefault();
		moved.current = true;
		setCursor(clampDate(next, min, max));
		setHovered(undefined);
	};
	const step = (label: string, months: number, glyph: string) => {
		const edge = months < 0 ? min : max;
		const stuck = edge.slice(0, 7) === cursor.slice(0, 7);
		return (
			<IconButton
				size="sm"
				aria-label={label}
				aria-disabled={stuck || undefined}
				disabled={disabled}
				onClick={() => stuck || turn(months)}
			>
				<span className={`cv-glyph ${glyph}`} aria-hidden="true" />
			</IconButton>
		);
	};

	const grid = {
		role: "grid",
		"aria-labelledby": title,
		"aria-multiselectable": mode !== "single" || undefined,
		"aria-readonly": readOnly || undefined,
		"aria-disabled": disabled,
		onKeyDown,
		onPointerLeave: () => setHovered(undefined),
	};
	const cell = (date: string) => ({
		role: "gridcell",
		tabIndex: disabled || outside(date) ? undefined : date === cursor ? 0 : -1,
		className: "cv-calendar-day",
		"aria-label": names.full(date),
		"aria-selected": isSelected(date),
		"aria-disabled": disabled || blocked(date) || undefined,
		"aria-current": date === now ? ("date" as const) : undefined,
		"data-range": rangePart(date, shown),
		onClick: ({ nativeEvent }: MouseEvent) => press(date, nativeEvent),
		onPointerEnter: ({ pointerType }: PointerEvent) => {
			if (anchor && pointerType !== "touch") setHovered(date);
		},
	});

	return (
		<div {...own}>
			<div className="cv-calendar-header">
				<div
					id={title}
					className="cv-calendar-title"
					aria-live="polite"
					suppressHydrationWarning
				>
					{names.month(cursor)}
				</div>
				{step(previousLabel, -1, "cv-glyph--back")}
				{step(nextLabel, 1, "cv-glyph--forward")}
			</div>
			<table className="cv-calendar-grid" {...grid}>
				<thead>
					<tr>
						{headings.map((date) => (
							<th
								key={date}
								scope="col"
								abbr={names.weekday(date)}
								suppressHydrationWarning
							>
								{(wide ? names.narrowWeekday : names.shortWeekday)(date)}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{weeks.map((week) => (
						<tr key={week.find(Boolean)}>
							{week.map((date, column) =>
								date ? (
									<td key={date} {...cell(date)}>
										<span suppressHydrationWarning>{names.day(date)}</span>
									</td>
								) : (
									<td key={headings[column]} />
								),
							)}
						</tr>
					))}
				</tbody>
			</table>
			<HiddenValues
				name={name}
				form={form}
				disabled={disabled}
				values={mode === "range" && value ? [chosen.join("/")] : chosen}
			/>
		</div>
	);
}
