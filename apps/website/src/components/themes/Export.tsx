import { Download } from "@lunarlabs/canvas-icons/react";
import {
	type ExportFormat,
	exportFormats,
	exportTheme,
	type ThemeSettings,
} from "@lunarlabs/canvas-themes";
import {
	Button,
	CodeBlock,
	Field,
	FieldError,
	FieldLabel,
	Input,
	Tabs,
	TabsList,
	TabsPanel,
	TabsTab,
} from "@lunarlabs/canvas-ui";
import { useMemo, useState } from "react";
import type { Edit } from "./controls/Controls";

export const formats: Record<ExportFormat, { label: string; usage: string }> = {
	css: { label: "CSS", usage: "Load it after the Canvas stylesheet." },
	"design-tokens": {
		label: "Design tokens",
		usage:
			"Design Tokens Community Group format. Import this file here to keep editing.",
	},
	"tokens-studio": {
		label: "Tokens Studio",
		usage: "Load it in the Tokens Studio plugin for Figma.",
	},
	tailwind: {
		label: "Tailwind 4",
		usage: "Import it after tailwindcss.",
	},
	"tailwind-preset": {
		label: "Tailwind 3",
		usage:
			"Add it to presets in the config. It writes the variables into @tailwind base.",
	},
	typescript: {
		label: "TypeScript",
		usage: "Every value resolved, with no CSS variables to look up.",
	},
};

const save = (filename: string, content: string) => {
	const url = URL.createObjectURL(new Blob([content], { type: "text/plain" }));
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	link.click();
	URL.revokeObjectURL(url);
};

export function ExportPanel({
	settings,
	name,
	edit,
}: {
	settings: ThemeSettings;
	name: string;
	edit: Edit;
}) {
	const [format, setFormat] = useState<ExportFormat>("css");
	const [draft, setDraft] = useState<string>();
	const { filename, content } = useMemo(
		() => exportTheme(settings, format),
		[settings, format],
	);
	return (
		<section id="export" className="theme-export">
			<h2>Export</h2>
			<div className="theme-export-bar">
				<Field invalid={draft !== undefined}>
					<FieldLabel>Theme name</FieldLabel>
					<Input
						value={draft ?? name}
						autoComplete="off"
						spellCheck={false}
						maxLength={64}
						onValueChange={(value) => {
							const valid = /^[a-z][a-z0-9-]*$/.test(value);
							setDraft(valid ? undefined : value);
							if (valid) edit("name", { name: value });
						}}
					/>
					<FieldError match={draft !== undefined}>
						Use lowercase letters, numbers and hyphens, starting with a letter.
					</FieldError>
				</Field>
				<Button onClick={() => save(filename, content)}>
					<Download size={16} /> Download {filename}
				</Button>
			</div>
			<Tabs
				value={format}
				onValueChange={(next) => next && setFormat(next as ExportFormat)}
			>
				<TabsList aria-label="Format">
					{exportFormats.map((id) => (
						<TabsTab key={id} value={id}>
							{formats[id].label}
						</TabsTab>
					))}
				</TabsList>
				<TabsPanel value={format}>
					<p>{formats[format].usage}</p>
					<CodeBlock filename={filename} code={content} />
				</TabsPanel>
			</Tabs>
		</section>
	);
}
