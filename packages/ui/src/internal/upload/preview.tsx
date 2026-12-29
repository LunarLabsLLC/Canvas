import { useEffect, useState } from "react";

export function FilePreview({ file }: { file: File }) {
	const [url, setUrl] = useState<string>();
	useEffect(() => {
		if (!file.type.startsWith("image/")) return;
		const created = URL.createObjectURL(file);
		setUrl(created);
		return () => {
			setUrl(undefined);
			URL.revokeObjectURL(created);
		};
	}, [file]);
	return (
		<span className="cv-upload-preview">
			{url ? (
				<img src={url} alt="" onError={() => setUrl(undefined)} />
			) : (
				<span className="cv-glyph cv-glyph--file" aria-hidden="true" />
			)}
		</span>
	);
}
