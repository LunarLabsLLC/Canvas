const cell = (text: string) => text.replaceAll("|", "\\|");

export const table = (head: string[], rows: string[][]) =>
	[head, head.map(() => "---"), ...rows]
		.map((row) => `| ${row.map(cell).join(" | ")} |`)
		.join("\n");

export const fence = (language: string, code: string) =>
	`\`\`\`${language}\n${code.trim()}\n\`\`\``;

export const list = (items: string[]) =>
	items.map((item) => `- ${item}`).join("\n");
