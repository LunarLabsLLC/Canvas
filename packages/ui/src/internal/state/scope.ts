import { type Context, use } from "react";

export function useScope<Value>(Scope: Context<Value | null>, name: string) {
	const value = use(Scope);
	if (!value) throw new Error(`Render this part inside <${name}>.`);
	return value;
}
