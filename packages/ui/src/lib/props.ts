import type { ComponentProps, ElementType } from "react";

export type PartProps<Part extends ElementType> = Omit<
	ComponentProps<Part>,
	"className"
> & { className?: string };

export type Named = { "aria-label": string } | { "aria-labelledby": string };

export const cx = (...names: (string | false | undefined)[]) =>
	names.filter(Boolean).join(" ");
