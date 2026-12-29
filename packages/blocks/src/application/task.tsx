"use client";

import { useState } from "react";

export function useTask() {
	const [pending, setPending] = useState(false);
	const [message, setMessage] = useState("");
	const [failed, setFailed] = useState(false);
	async function run(work: () => Promise<void>, success: string) {
		if (pending) return;
		setMessage("");
		setPending(true);
		try {
			await work();
			setFailed(false);
			setMessage(success);
		} catch {
			setFailed(true);
			setMessage("That didn’t work. Check your details and try again.");
		} finally {
			setPending(false);
		}
	}
	return {
		pending,
		run,
		clear: () => setMessage(""),
		feedback: message && (
			<p className="cb-feedback" role={failed ? "alert" : "status"}>
				{message}
			</p>
		),
	};
}

export type Editable<Data, Change = Data> =
	| { data: Data; onSave: (change: Change) => Promise<void> }
	| { data?: never; onSave?: never };
