"use client";

import { useEffect, useRef, useState } from "react";
import { IconButton } from "../foundations/icon-button.js";
import {
	type CodeFile,
	type CodeToken,
	type CodeTokens,
	copyable,
} from "../internal/code/source.js";
import { CodeView, type Highlight } from "../internal/code/view.js";
import { type ChangeHandler, useControlled } from "../internal/state/change.js";
import { cx, type PartProps } from "../lib/props.js";
import { Tabs, TabsList, TabsPanel, TabsTab } from "../navigation/tabs.js";

export type { CodeFile, CodeToken, CodeTokens };
export type CodeHighlighter = Highlight;

export interface NamedCodeFile extends CodeFile {
	filename: string;
}

const words = {
	code: "Code",
	files: "Files",
	wrap: "Wrap lines",
	copy: "Copy code",
	copied: "Copied",
	copyFailed: "Could not copy. The code is selected.",
};

type Source =
	| (CodeFile & { files?: undefined })
	| ({ files: readonly NamedCodeFile[] } & {
			[Key in keyof CodeFile]?: undefined;
	  });

export type CodeBlockProps = Omit<
	PartProps<"div">,
	"children" | "defaultValue"
> &
	Source & {
		file?: string;
		defaultFile?: string;
		onFileChange?: ChangeHandler<string, "item-press" | "list-navigation">;
		highlight?: CodeHighlighter;
		lineNumbers?: boolean;
		wrap?: boolean;
		defaultWrap?: boolean;
		onWrapChange?: ChangeHandler<boolean, "toggle-press">;
		labels?: Partial<typeof words>;
	};

export function CodeBlock({
	files,
	code = "",
	filename,
	language,
	diff,
	highlightLines,
	tokens,
	file: controlledFile,
	defaultFile = files?.[0]?.filename ?? "",
	onFileChange,
	highlight,
	lineNumbers = false,
	wrap: controlledWrap,
	defaultWrap = false,
	onWrapChange,
	labels,
	className,
	...props
}: CodeBlockProps) {
	const names = { ...words, ...labels };
	const view = useRef<HTMLPreElement>(null);
	const [open, setOpen] = useControlled(
		controlledFile,
		defaultFile,
		onFileChange,
	);
	const [wrap, setWrap] = useControlled(
		controlledWrap,
		defaultWrap,
		onWrapChange,
	);
	const [copied, setCopied] = useState<boolean>();
	useEffect(() => {
		if (!copied) return;
		const timer = setTimeout(() => setCopied(undefined), 2000);
		return () => clearTimeout(timer);
	}, [copied]);

	const single = { code, filename, language, diff, highlightLines, tokens };
	const current = files?.find((file) => file.filename === open) ?? files?.[0];

	const copy = async () => {
		try {
			await navigator.clipboard.writeText(copyable(current ?? single));
			setCopied(true);
		} catch {
			if (view.current) getSelection()?.selectAllChildren(view.current);
			setCopied(false);
		}
	};

	const viewOf = (file: CodeFile) => (
		<CodeView
			ref={!files || file === current ? view : undefined}
			file={file}
			name={file.filename ?? names.code}
			numbered={lineNumbers}
			focusable={files !== undefined}
			highlight={highlight}
		/>
	);
	const actions = (
		<div className="cv-code-actions">
			<span className="cv-code-status" aria-live="polite">
				{copied && names.copied}
				{copied === false && names.copyFailed}
			</span>
			{(files || filename) && (
				<IconButton
					size="sm"
					aria-label={names.wrap}
					aria-pressed={wrap}
					onClick={({ nativeEvent }) =>
						setWrap(!wrap, "toggle-press", nativeEvent)
					}
				>
					<span className="cv-glyph cv-glyph--wrap" aria-hidden="true" />
				</IconButton>
			)}
			<IconButton size="sm" aria-label={names.copy} onClick={copy}>
				<span
					className={cx("cv-glyph", `cv-glyph--${copied ? "check" : "copy"}`)}
					aria-hidden="true"
				/>
			</IconButton>
		</div>
	);
	const root = {
		...props,
		className: cx("cv-code", className),
		"data-wrap": wrap ? "" : undefined,
	};

	if (!files)
		return (
			<div {...root}>
				{filename && (
					<div className="cv-code-header">
						<span className="cv-code-name">{filename}</span>
						{actions}
					</div>
				)}
				{viewOf(single)}
				{!filename && actions}
			</div>
		);
	return (
		<Tabs
			{...root}
			value={current?.filename ?? null}
			onValueChange={(next, { reason, event }) =>
				setOpen(next ?? "", reason, event)
			}
		>
			<div className="cv-code-header">
				<TabsList aria-label={names.files}>
					{files.map((file) => (
						<TabsTab key={file.filename} value={file.filename}>
							{file.filename}
						</TabsTab>
					))}
				</TabsList>
				{actions}
			</div>
			{files.map((file) => (
				<TabsPanel key={file.filename} value={file.filename} keepMounted>
					{viewOf(file)}
				</TabsPanel>
			))}
		</Tabs>
	);
}
