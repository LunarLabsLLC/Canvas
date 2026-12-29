import type { ThemeName } from "@lunarlabs/canvas-themes";
import { Select } from "@lunarlabs/canvas-ui";
import { useCallback, useEffect, useRef } from "react";
import { themeLabel } from "../../../lib/themes/roles";

export function Pane({
	title,
	names,
	shown,
	onShow,
	css,
	failing,
}: {
	title: string;
	names: ThemeName[];
	shown: ThemeName;
	onShow: (name: ThemeName) => void;
	css: string;
	failing: number;
}) {
	const frame = useRef<HTMLIFrameElement>(null);
	const paint = useCallback(() => {
		const document = frame.current?.contentDocument;
		const style = document?.getElementById("theme");
		if (!document || !style) return;
		style.textContent = css;
		document.documentElement.dataset.theme = shown;
	}, [css, shown]);
	useEffect(paint, [paint]);
	return (
		<div className="theme-pane">
			<div>
				<Select
					aria-label={`${title} preview`}
					items={names.map((name) => ({
						value: name,
						label: themeLabel(name),
					}))}
					value={shown}
					onValueChange={(name) => name && onShow(name as ThemeName)}
				/>
				<a
					href="#contrast"
					className={`cv-badge cv-badge--${failing > 0 ? "error" : "success"}`}
				>
					{failing > 0 ? `${failing} below contrast` : "Contrast passes"}
				</a>
			</div>
			<iframe
				ref={frame}
				title={`${themeLabel(shown)} preview`}
				src="/themes/preview/"
				onLoad={paint}
			/>
		</div>
	);
}
