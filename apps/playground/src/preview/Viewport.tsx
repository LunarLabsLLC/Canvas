import { IconButton, Spinner } from "@lunarlabs/canvas-ui";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Tool } from "../config/catalog";
import { type Frame, frames } from "../config/share";
import { Monitor, Phone, Play, Refresh, Ruler, Tablet } from "../shell/icons";

const devices = { Desktop: Monitor, Tablet, Phone };

export default function Viewport({
	tool,
	frame,
	choose,
	encoded,
	name,
}: {
	tool: Tool;
	frame: Frame;
	choose: (frame: Frame) => void;
	encoded: string;
	name: string;
}) {
	const host = useRef<HTMLDivElement>(null);
	const preview = useRef<HTMLIFrameElement>(null);
	const [size, setSize] = useState({ width: 0, height: 0 });
	const motion = tool === "Motion";
	const measurable = tool === "Components" || tool === "Icons";
	const [measure, setMeasure] = useState(measurable);
	const [zoom, setZoom] = useState<number>();
	const level =
		zoom ??
		(frame === "Desktop" &&
		size.width >= 720 &&
		(tool === "Icons" || name === "button")
			? 1.5
			: 0);
	const [status, setStatus] = useState("loading");
	const width = frames[frame];
	const scale = level || Math.min(1, size.width / width);
	const height = scale ? Math.round(size.height / scale) : 0;
	useLayoutEffect(() => {
		const area = host.current;
		if (!area) return;
		setSize(area.getBoundingClientRect());
		const observer = new ResizeObserver(([entry]) => {
			if (entry)
				setSize({
					width: entry.contentRect.width,
					height: entry.contentRect.height,
				});
		});
		observer.observe(area);
		return () => observer.disconnect();
	}, []);
	useEffect(() => {
		const receive = (event: MessageEvent) => {
			if (
				event.source !== preview.current?.contentWindow ||
				event.origin !== "null"
			)
				return;
			if (event.data === "studio:ready") setStatus("ready");
			if (event.data === "studio:error") setStatus("error");
		};
		window.addEventListener("message", receive);
		const timeout = setTimeout(
			() => setStatus((current) => (current === "loading" ? "error" : current)),
			10000,
		);
		return () => {
			window.removeEventListener("message", receive);
			clearTimeout(timeout);
		};
	}, []);
	useLayoutEffect(() => {
		if (host.current)
			host.current.scrollLeft = (width * scale - size.width) / 2;
	}, [width, scale, size.width]);
	const send = () => preview.current?.contentWindow?.postMessage(encoded, "*");
	useEffect(() => {
		preview.current?.contentWindow?.postMessage(encoded, "*");
	}, [encoded]);
	return (
		<section className="viewport" aria-label="Preview">
			<div className="device-bar">
				<strong>Preview</strong>
				<div className="devices">
					{(Object.keys(frames) as Frame[]).map((key) => {
						const Icon = devices[key];
						return (
							<IconButton
								key={key}
								aria-label={key}
								aria-pressed={frame === key}
								size="sm"
								title={`${key} · ${frames[key]} px`}
								onClick={() => {
									choose(key);
									setZoom(0);
								}}
							>
								<Icon />
							</IconButton>
						);
					})}
				</div>
				<div className="devices preview-actions">
					{measurable && (
						<IconButton
							size="sm"
							aria-label="Show dimensions"
							title="Show dimensions"
							aria-pressed={measure}
							onClick={() => setMeasure(!measure)}
						>
							<Ruler />
						</IconButton>
					)}
					<IconButton
						size="sm"
						onClick={send}
						aria-label={motion ? "Replay" : "Restart preview"}
						title={motion ? "Replay" : "Restart preview"}
					>
						{motion ? <Play /> : <Refresh />}
					</IconButton>
				</div>
			</div>
			<section
				className="workspace"
				ref={host}
				aria-label="Preview canvas"
				tabIndex={width * scale > size.width ? 0 : undefined}
			>
				<div
					className="sheet"
					style={{ width: width * scale, height: height * scale }}
				>
					<iframe
						ref={preview}
						title="Live preview"
						sandbox="allow-scripts"
						src={`/studio/preview/${tool}.html${measure ? "?measure" : ""}`}
						onLoad={send}
						width={width}
						height={height}
						style={{
							visibility: status === "loading" ? "hidden" : "visible",
							transform: `scale(${scale})`,
						}}
					/>
				</div>
				{status === "loading" && <Spinner aria-label="Loading preview" />}
				{status === "error" && (
					<p role="alert">Preview unavailable. Reload Studio to retry.</p>
				)}
			</section>
			<div className="measurements">
				<span>
					{width} × {height} px
				</span>
				<select
					aria-label="Preview zoom"
					value={level}
					onChange={(e) => setZoom(Number(e.target.value))}
				>
					<option value={0}>
						Fit · {Math.round(Math.min(1, size.width / width) * 100)}%
					</option>
					{[0.5, 0.75, 1, 1.5, 2].map((value) => (
						<option key={value} value={value}>
							{value * 100}%
						</option>
					))}
				</select>
			</div>
		</section>
	);
}
