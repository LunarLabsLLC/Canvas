import * as Base from "@ui-sdk/react/menu";
import type { ReactNode } from "react";
import { cx, type PartProps } from "../lib/props.js";

export {
	Menu as DropdownMenu,
	MenuGroup as DropdownMenuGroup,
	type MenuProps as DropdownMenuProps,
	MenuRadioGroup as DropdownMenuRadioGroup,
	MenuTrigger as DropdownMenuTrigger,
} from "@ui-sdk/react/menu";

export type DropdownMenuContentProps = PartProps<typeof Base.MenuContent>;
export type DropdownMenuLabelProps = PartProps<typeof Base.MenuGroupLabel>;
export type DropdownMenuSeparatorProps = PartProps<typeof Base.MenuSeparator>;
export type DropdownMenuItemProps = Omit<
	PartProps<typeof Base.MenuItem>,
	"children"
> & { children?: ReactNode };
export type DropdownMenuCheckboxItemProps = Omit<
	PartProps<typeof Base.MenuCheckboxItem>,
	"children"
> & { children?: ReactNode };
export type DropdownMenuRadioItemProps = Omit<
	PartProps<typeof Base.MenuRadioItem>,
	"children"
> & { children?: ReactNode };

export function DropdownMenuContent({
	className,
	...props
}: DropdownMenuContentProps) {
	return (
		<Base.MenuContent
			sideOffset={4}
			className={cx("cv-menu", className)}
			{...props}
		/>
	);
}

export function DropdownMenuItem({
	destructive,
	shortcut,
	className,
	children,
	...props
}: DropdownMenuItemProps) {
	return (
		<Base.MenuItem
			destructive={destructive}
			shortcut={shortcut}
			className={cx(
				"cv-menu-item",
				destructive && "cv-menu-item--danger",
				className,
			)}
			{...props}
		>
			<span className="cv-menu-item-text">{children}</span>
			{shortcut && <Base.MenuShortcut className="cv-menu-shortcut" />}
		</Base.MenuItem>
	);
}

export function DropdownMenuCheckboxItem({
	className,
	children,
	...props
}: DropdownMenuCheckboxItemProps) {
	return (
		<Base.MenuCheckboxItem className={cx("cv-menu-item", className)} {...props}>
			<span className="cv-menu-item-text">{children}</span>
			<Base.MenuItemIndicator className="cv-glyph cv-glyph--check" />
		</Base.MenuCheckboxItem>
	);
}

export function DropdownMenuRadioItem({
	className,
	children,
	...props
}: DropdownMenuRadioItemProps) {
	return (
		<Base.MenuRadioItem className={cx("cv-menu-item", className)} {...props}>
			<span className="cv-menu-item-text">{children}</span>
			<Base.MenuItemIndicator className="cv-glyph cv-glyph--check" />
		</Base.MenuRadioItem>
	);
}

export function DropdownMenuLabel({
	className,
	...props
}: DropdownMenuLabelProps) {
	return (
		<Base.MenuGroupLabel
			className={cx("cv-menu-label", className)}
			{...props}
		/>
	);
}

export function DropdownMenuSeparator({
	className,
	...props
}: DropdownMenuSeparatorProps) {
	return (
		<Base.MenuSeparator
			className={cx("cv-menu-separator", className)}
			{...props}
		/>
	);
}
