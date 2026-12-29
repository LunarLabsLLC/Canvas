import { useEffect, useState } from "react";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldLabel,
	FileUpload,
	Grid,
} from "../../src/index.js";

const picture =
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" fill="#c8ddd6"/><path d="M0 36 16 20l12 12 6-6 14 12v10H0Z" fill="#4b6b64"/><circle cx="34" cy="14" r="5" fill="#f4faf8"/></svg>';

const sample = (name: string, type: string, content: string | number) =>
	new File(
		[typeof content === "string" ? content : new Uint8Array(content)],
		name,
		{ type, lastModified: 0 },
	);

const samples = [
	sample("harbour-at-dusk.svg", "image/svg+xml", picture),
	sample(
		"quarterly-report-with-a-very-long-name-2026.pdf",
		"application/pdf",
		2_400_000,
	),
	sample("invoice-0412.pdf", "application/pdf", 310_000),
	sample("contract.pdf", "application/pdf", 84_000),
];

const states = [
	{},
	{ progress: 62 },
	{ progress: 100 },
	{ error: "The connection was lost" },
];

export const Uploads = () => {
	const [files, setFiles] = useState<File[]>([]);
	const [progress, setProgress] = useState(0);
	useEffect(() => {
		if (files.length === 0 || progress >= 100) return;
		const timer = setTimeout(() => setProgress(progress + 20), 200);
		return () => clearTimeout(timer);
	}, [files, progress]);
	return (
		<Grid columns={2} gap={6}>
			<Field>
				<FieldLabel>Attachments</FieldLabel>
				<FileUpload
					defaultValue={samples}
					accept="image/*,.pdf"
					maxFiles={5}
					maxSize={5_000_000}
					getFileState={(file) => states[samples.indexOf(file)]}
				/>
				<FieldDescription>Images or PDFs, up to 5 MB each.</FieldDescription>
			</Field>
			<Field>
				<FieldLabel>Logo</FieldLabel>
				<FileUpload
					required
					accept="image/*"
					maxFiles={1}
					value={files}
					onValueChange={(next) => {
						setFiles(next);
						setProgress(0);
					}}
					getFileState={() => ({ progress })}
				/>
				<FieldError />
			</Field>
			<Field disabled>
				<FieldLabel>Signed contract</FieldLabel>
				<FileUpload defaultValue={samples.slice(3)} />
			</Field>
		</Grid>
	);
};
