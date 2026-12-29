export interface CodeToken {
	content: string;
	color?: string;
}

export type CodeTokens = readonly (readonly CodeToken[])[];

export interface CodeFile {
	code: string;
	filename?: string;
	language?: string;
	diff?: boolean;
	highlightLines?: readonly (number | readonly [number, number])[];
	tokens?: CodeTokens;
}

export interface CodeLine {
	index: number;
	kind: "same" | "added" | "removed" | "hunk";
	text: string;
	number?: number;
}

const linesOf = (code: string) => code.replace(/\r?\n$/, "").split(/\r?\n/);

function readDiff(code: string) {
	const source = linesOf(code);
	const start = source.findIndex((line) => line.startsWith("@@"));
	const lines: CodeLine[] = [];
	let before = 1;
	let after = 1;
	for (const line of source.slice(Math.max(start, 0))) {
		const index = lines.length;
		const text = line.slice(1);
		if (line.startsWith("@@")) {
			const [, from, to] = /-(\d+)\S* \+(\d+)/.exec(line) ?? [];
			before = Number(from ?? before);
			after = Number(to ?? after);
			lines.push({ index, kind: "hunk", text: line });
		} else if (line.startsWith("+")) {
			lines.push({ index, kind: "added", text, number: after++ });
		} else if (line.startsWith("-")) {
			lines.push({ index, kind: "removed", text, number: before++ });
		} else if (!line.startsWith("\\ ")) {
			before++;
			lines.push({
				index,
				kind: "same",
				text: line.startsWith(" ") ? text : line,
				number: after++,
			});
		}
	}
	return lines;
}

export const readLines = ({ code, diff }: CodeFile): CodeLine[] =>
	diff
		? readDiff(code)
		: linesOf(code).map((text, index) => ({
				index,
				kind: "same",
				text,
				number: index + 1,
			}));

export const highlightable = (lines: readonly CodeLine[]) =>
	lines.map(({ kind, text }) => (kind === "hunk" ? "" : text)).join("\n");

export const copyable = (file: CodeFile) =>
	file.diff
		? readDiff(file.code)
				.filter(({ kind }) => kind === "same" || kind === "added")
				.map(({ text }) => text)
				.join("\n")
		: file.code;
