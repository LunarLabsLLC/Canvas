import type { MouseEvent } from "react";

export const followsLink = ({
	target,
	metaKey,
	ctrlKey,
	shiftKey,
}: MouseEvent) =>
	!(metaKey || ctrlKey || shiftKey) && !!(target as Element).closest("a[href]");
