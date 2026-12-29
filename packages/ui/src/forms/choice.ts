import { createElement, type ReactNode } from "react";

export interface ChoiceProps {
	children?: ReactNode;
}

export const choice = (control: ReactNode, label: ReactNode) =>
	label
		? createElement(
				"label",
				{ className: "cv-choice" },
				control,
				createElement("span", null, label),
			)
		: control;
