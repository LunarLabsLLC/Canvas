import { Field, FieldLabel, FileUpload } from "@lunarlabs/canvas-ui";
import { useEffect, useState } from "react";

export default function Demo() {
	const [files, setFiles] = useState<File[]>([]);
	const [sent, setSent] = useState(new Map<File, number>());

	useEffect(() => {
		if (files.every((file) => sent.get(file) === 100)) return;
		const step = (file: File): [File, number] => [
			file,
			Math.min(100, (sent.get(file) ?? 0) + 10),
		];
		const timer = setTimeout(() => setSent(new Map(files.map(step))), 200);
		return () => clearTimeout(timer);
	}, [files, sent]);

	return (
		<Field name="backups">
			<FieldLabel>Backups</FieldLabel>
			<FileUpload
				value={files}
				onValueChange={setFiles}
				getFileState={(file) => ({ progress: sent.get(file) ?? 0 })}
			/>
		</Field>
	);
}
