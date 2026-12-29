import { Code, Download } from "@lunarlabs/canvas-icons/react";
import { type ExportedTheme, exportFormats } from "@lunarlabs/canvas-themes";
import { Button, CodeBlock, Spinner } from "@lunarlabs/canvas-ui";
import { useEffect, useState } from "react";
import { formats } from "../../../website/src/lib/themes/formats";
import type { Config } from "../config/share";
import { file } from "./files";
import type { Format } from "./source";

export default function Source({
	config,
	preferred,
	onFormatChange,
	expanded = false,
}: {
	config: Config;
	preferred: Format | undefined;
	onFormatChange: (format: Format) => void;
	expanded?: boolean;
}) {
	const { tool } = config;
	const options: Format[] =
		tool === "Themes"
			? exportFormats
			: tool === "Icons"
				? ["svg", "react"]
				: tool === "Motion"
					? ["react"]
					: ["react", "html"];
	const format =
		preferred && options.includes(preferred)
			? preferred
			: (options[0] ?? "react");
	const [result, setResult] = useState<ExportedTheme>();
	const [notice, setNotice] = useState("");
	const [pending, setPending] = useState(false);
	useEffect(() => {
		let current = true;
		setNotice("");
		setResult(undefined);
		file(config, format)
			.then((next) => {
				if (current) setResult(next);
			})
			.catch(() => {
				if (current)
					setNotice("Export failed. Choose another format or retry.");
			});
		return () => {
			current = false;
		};
	}, [config, format]);
	const save = async () => {
		if (!result) return;
		setPending(true);
		try {
			const { download } = await import(
				"../../../website/src/lib/icons/drawing"
			);
			download(
				result.filename,
				new Blob([result.content], {
					type: format === "svg" ? "image/svg+xml" : "text/plain",
				}),
			);
			setNotice("Download requested.");
		} catch {
			setNotice("Download failed. Copy the source instead.");
		} finally {
			setPending(false);
		}
	};
	return (
		<section
			className="source"
			aria-label={expanded ? "Export source" : "Source"}
		>
			<div className="source-bar">
				<Code size={16} />
				<strong>Source</strong>
				<select
					aria-label="Export format"
					value={format}
					onChange={(event) => onFormatChange(event.target.value as Format)}
				>
					{options.map((key) => (
						<option value={key} key={key}>
							{key === "react"
								? "React"
								: key === "html" || key === "svg"
									? key.toUpperCase()
									: formats[key].label}
						</option>
					))}
				</select>
				{expanded && (
					<Button size="sm" disabled={!result} loading={pending} onClick={save}>
						<Download />
						Download
					</Button>
				)}
			</div>
			{notice && <p role="status">{notice}</p>}
			{result ? (
				<CodeBlock code={result.content} lineNumbers defaultWrap />
			) : (
				!notice && <Spinner aria-label="Preparing source" />
			)}
		</section>
	);
}
