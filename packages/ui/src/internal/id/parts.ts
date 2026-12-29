import { useCallback, useId, useLayoutEffect, useState } from "react";

interface Part {
	kind: string;
	id: string;
}

export interface Parts {
	register(kind: string, id: string): () => void;
	ids(...kinds: string[]): string | undefined;
}

export const joinIds = (...ids: (string | undefined)[]) =>
	ids.filter(Boolean).join(" ") || undefined;

export function useParts(): Parts {
	const [parts, setParts] = useState<readonly Part[]>([]);
	const register = useCallback((kind: string, id: string) => {
		const part = { kind, id };
		setParts((all) => [...all, part]);
		return () => setParts((all) => all.filter((other) => other !== part));
	}, []);
	return {
		register,
		ids: (...kinds) =>
			joinIds(
				...parts.filter(({ kind }) => kinds.includes(kind)).map(({ id }) => id),
			),
	};
}

export function usePart(
	parts: Pick<Parts, "register"> | null,
	kind: string,
	own?: string,
	present = true,
) {
	const generated = useId();
	const id = own ?? generated;
	const register = parts?.register;
	useLayoutEffect(
		() => (present ? register?.(kind, id) : undefined),
		[register, kind, id, present],
	);
	return id;
}
