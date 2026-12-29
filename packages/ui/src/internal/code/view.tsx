import {
	type CSSProperties,
	type Ref,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { mergeRefs } from "../render/render-element.js";
import { useOverflow } from "../scroll/overflow.js";
import {
	type CodeFile,
	type CodeToken,
	type CodeTokens,
	highlightable,
	readLines,
} from "./source.js";

export type Highlight = (
	code: string,
	language: string,
) => CodeTokens | Promise<CodeTokens>;

export interface CodeViewProps {
	file: CodeFile;
	name: string;
	numbered: boolean;
	focusable: boolean;
	highlight?: Highlight;
	ref?: Ref<HTMLPreElement>;
}

const tags = {
	same: "span",
	hunk: "span",
	added: "ins",
	removed: "del",
} as const;
const signs = { same: " ", hunk: " ", added: "+", removed: "-" };

function useTokens(file: CodeFile, code: string, highlight?: Highlight) {
	const { language, tokens } = file;
	const [made, setMade] = useState<{ code: string; tokens: CodeTokens }>();
	useEffect(() => {
		if (tokens || !highlight || !language) return;
		let stale = false;
		const run = async () => {
			const result = await highlight(code, language);
			if (!stale) setMade({ code, tokens: result });
		};
		run();
		return () => {
			stale = true;
		};
	}, [code, language, tokens, highlight]);
	return tokens ?? (made?.code === code ? made.tokens : undefined);
}

function paint(tokens: readonly CodeToken[]) {
	let start = 0;
	return tokens.map(({ content, color }) => {
		const key = start;
		start += content.length;
		return (
			<span key={key} style={{ color }}>
				{content}
			</span>
		);
	});
}

export function CodeView({
	file,
	name,
	numbered,
	focusable,
	highlight,
	ref,
}: CodeViewProps) {
	const view = useRef<HTMLPreElement>(null);
	const scrolls = useOverflow(view);
	const { code, diff, highlightLines } = file;
	const lines = useMemo(() => readLines({ code, diff }), [code, diff]);
	const tokens = useTokens(file, highlightable(lines), highlight);
	const digits = numbered
		? `${Math.max(...lines.map(({ number = 1 }) => number))}`.length
		: 0;
	const columns = digits + (diff ? 1 : 0) + (digits && diff ? 1 : 0);
	const gutter = { "--gutter": `${columns}ch` } as CSSProperties;

	const drawn = useMemo(
		() =>
			lines.map(({ index, kind, text, number }) => {
				const marked =
					kind === "same" &&
					highlightLines?.some((range) => {
						const [from, to] =
							typeof range === "number" ? [range, range] : range;
						return number !== undefined && from <= number && number <= to;
					});
				const Line = marked ? "mark" : tags[kind];
				const painted = kind === "hunk" ? undefined : tokens?.[index];
				const count = digits && `${number ?? ""}`.padStart(digits);
				return (
					<Line
						key={index}
						className="cv-code-line"
						data-hunk={kind === "hunk" ? "" : undefined}
						data-gutter={
							[count, diff && signs[kind]]
								.filter((part) => typeof part === "string")
								.join(" ") || undefined
						}
					>
						{painted ? paint(painted) : text}
						{"\n"}
					</Line>
				);
			}),
		[lines, tokens, highlightLines, digits, diff],
	);

	return (
		<div
			className="cv-code-frame cv-scroll-edges"
			dir="ltr"
			style={columns ? gutter : undefined}
		>
			<pre
				ref={mergeRefs(view, ref)}
				className="cv-code-view"
				{...((focusable || scrolls) && {
					role: "region",
					tabIndex: 0,
					"aria-label": name,
				})}
			>
				<code>{drawn}</code>
			</pre>
		</div>
	);
}
