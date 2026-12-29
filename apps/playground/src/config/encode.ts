import type { Config } from "./share";

export const limit = 8192;

export function encode(config: Config) {
	const encoded = encodeURIComponent(JSON.stringify(config));
	if (encoded.length > limit) throw new Error("Studio link is too long");
	return encoded;
}
