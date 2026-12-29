"use client";

import { Button } from "@lunarlabs/canvas-ui/button";
import { Skeleton } from "@lunarlabs/canvas-ui/skeleton";
import { type ReactNode, useSyncExternalStore } from "react";

export interface FeedProps {
	state?: "loading" | "empty" | "error" | "degraded";
	onRetry?: () => void;
}

export function Operations({
	title,
	state,
	onRetry,
	empty,
	sample,
	className = "",
	mark,
	children,
}: FeedProps & {
	title: string;
	sample: boolean | string;
	className?: string;
	mark?: ReactNode;
	empty: string;
	children: ReactNode;
}) {
	return (
		<section className={`cb-section cb-operations ${className}`}>
			<header>
				{mark}
				<h1>{title}</h1>
				{sample && (
					<span className="cb-sample">
						{sample === true ? "Sample data · UTC" : sample}
					</span>
				)}
			</header>
			{state === "loading" ? (
				<div className="cb-notice" aria-busy="true">
					<p>Loading {title.toLowerCase()}…</p>
					<Skeleton />
					<Skeleton />
				</div>
			) : state === "error" ? (
				<div className="cb-notice">
					<p role="alert">Couldn’t load {title.toLowerCase()}.</p>
					{onRetry && (
						<Button variant="secondary" onClick={onRetry}>
							Try again
						</Button>
					)}
				</div>
			) : state === "empty" ? (
				<p className="cb-notice" role="status">
					{empty}
				</p>
			) : (
				children
			)}
		</section>
	);
}

const narrow = "(max-width: 580px)";
function observeWidth(listener: () => void) {
	const media = matchMedia(narrow);
	media.addEventListener("change", listener);
	return () => media.removeEventListener("change", listener);
}

export function useNarrow() {
	return useSyncExternalStore(
		observeWidth,
		() => matchMedia(narrow).matches,
		() => false,
	);
}
