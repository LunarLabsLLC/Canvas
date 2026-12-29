"use client";

import * as Base from "@ui-sdk/react/select";
import type { ReactNode } from "react";
import { cx, type PartProps } from "../lib/props.js";

export interface SelectOption {
	value: string;
	label: string;
	disabled?: boolean;
}

export interface SelectOptionGroup {
	type: "group";
	label: string;
	items: (string | SelectOption)[];
}

export type SelectItems = (string | SelectOption | SelectOptionGroup)[];

type TriggerProp =
	| "className"
	| "style"
	| "id"
	| "ref"
	| "autoFocus"
	| "onBlur"
	| "onFocus"
	| "aria-label"
	| "aria-labelledby"
	| "aria-describedby";

export type SelectProps<Multiple extends boolean | undefined = false> = Omit<
	Base.SelectProps<string, Multiple>,
	| "children"
	| "items"
	| "emptyItems"
	| "query"
	| "defaultQuery"
	| "onQueryChange"
	| "filter"
	| "status"
	| "onLoadMore"
	| "announcement"
> &
	Pick<PartProps<typeof Base.SelectTrigger>, TriggerProp> & {
		items: SelectItems;
	};

function renderItem(item: SelectItems[number]): ReactNode {
	if (typeof item === "object" && "items" in item)
		return (
			<Base.SelectGroup key={item.label}>
				<Base.SelectGroupLabel className="cv-menu-label">
					{item.label}
				</Base.SelectGroupLabel>
				{item.items.map(renderItem)}
			</Base.SelectGroup>
		);
	const { value, label, disabled }: SelectOption =
		typeof item === "string" ? { value: item, label: item } : item;
	return (
		<Base.SelectItem
			key={value}
			value={value}
			disabled={disabled}
			className="cv-menu-item"
		>
			<span className="cv-menu-item-text">{label}</span>
			<Base.SelectItemIndicator className="cv-glyph cv-glyph--check" />
		</Base.SelectItem>
	);
}

export function Select<Multiple extends boolean | undefined = false>({
	items,
	className,
	style,
	id,
	ref,
	autoFocus,
	onBlur,
	onFocus,
	"aria-label": label,
	"aria-labelledby": labelledBy,
	"aria-describedby": describedBy,
	...props
}: SelectProps<Multiple>) {
	return (
		<Base.Select<string, Multiple>
			{...(props as Base.SelectProps<string, Multiple>)}
			items={items}
		>
			<Base.SelectTrigger
				className={cx("cv-input cv-select", className)}
				style={style}
				id={id}
				ref={ref}
				autoFocus={autoFocus}
				onBlur={onBlur}
				onFocus={onFocus}
				aria-label={label}
				aria-labelledby={labelledBy}
				aria-describedby={describedBy}
			>
				<Base.SelectValue />
			</Base.SelectTrigger>
			<Base.SelectContent className="cv-menu" sideOffset={4}>
				{items.map(renderItem)}
			</Base.SelectContent>
		</Base.Select>
	);
}
