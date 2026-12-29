"use client";

import { type ComponentProps, useState } from "react";
import { cx } from "../lib/props.js";

export interface AvatarProps extends Omit<ComponentProps<"span">, "children"> {
	name: string;
	src?: string;
	size?: "sm" | "md" | "lg";
}

function initials(name: string) {
	const words = name.trim().split(/\s+/);
	return [words[0], words.length > 1 ? words.at(-1) : undefined]
		.map((word) => Array.from(word ?? "")[0] ?? "")
		.join("")
		.toUpperCase();
}

export function Avatar({
	name,
	src,
	size = "md",
	className,
	...props
}: AvatarProps) {
	const [brokenSrc, setBrokenSrc] = useState<string>();
	return (
		<span
			role="img"
			aria-label={name}
			className={cx(
				"cv-avatar",
				size !== "md" && `cv-avatar--${size}`,
				className,
			)}
			{...props}
		>
			<span aria-hidden="true">{initials(name)}</span>
			{src && src !== brokenSrc && (
				<img
					key={src}
					src={src}
					alt=""
					ref={(image) => {
						if (image?.complete && image.naturalWidth === 0) setBrokenSrc(src);
					}}
					onError={() => setBrokenSrc(src)}
				/>
			)}
		</span>
	);
}
