export const cacheControl = "public, max-age=31536000, immutable";

export const contentTypes = {
	".css": "text/css; charset=utf-8",
	".svg": "image/svg+xml",
	".txt": "text/plain; charset=utf-8",
	".json": "application/json",
};

export const uploadCommands = (version: string) =>
	[
		`! aws s3 ls "s3://$CDN_BUCKET/${version}/"`,
		...Object.entries(contentTypes).map(
			([extension, type]) =>
				`aws s3 cp cdn/ "s3://$CDN_BUCKET/" --recursive --exclude "*" --include "*${extension}" --content-type "${type}" --cache-control "${cacheControl}"`,
		),
	].join(" &&\n");
