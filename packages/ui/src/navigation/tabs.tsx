import * as Base from "@ui-sdk/react/tabs";
import type { ReactNode } from "react";
import { cx, type PartProps } from "../lib/props.js";

export type TabsProps = PartProps<typeof Base.Tabs>;
export type TabsListProps = Omit<
	PartProps<typeof Base.TabsList>,
	"children"
> & {
	children?: ReactNode;
};
export type TabsTabProps = PartProps<typeof Base.TabsTab>;
export type TabsPanelProps = PartProps<typeof Base.TabsPanel>;

export function Tabs({ className, ...props }: TabsProps) {
	return <Base.Tabs className={cx("cv-tabs", className)} {...props} />;
}

export function TabsList({ className, children, ...props }: TabsListProps) {
	return (
		<Base.TabsList className={cx("cv-tabs-list", className)} {...props}>
			{children}
			<Base.TabsIndicator className="cv-tabs-indicator" />
		</Base.TabsList>
	);
}

export function TabsTab({ className, ...props }: TabsTabProps) {
	return <Base.TabsTab className={cx("cv-tabs-tab", className)} {...props} />;
}

export function TabsPanel({ className, ...props }: TabsPanelProps) {
	return (
		<Base.TabsPanel className={cx("cv-tabs-panel", className)} {...props} />
	);
}
