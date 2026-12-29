import { Button } from "@lunarlabs/canvas-ui";
import { useState } from "react";

export default function Demo() {
	const [saving, setSaving] = useState(false);
	return (
		<Button
			loading={saving}
			onClick={() => {
				setSaving(true);
				setTimeout(() => setSaving(false), 2000);
			}}
		>
			Save changes
		</Button>
	);
}
