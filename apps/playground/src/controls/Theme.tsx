import { createThemes, type ThemeSettings } from "@lunarlabs/canvas-themes";
import { useMemo } from "react";
import { measureThemes } from "../../../website/src/components/themes/controls/Contrast";
import { ThemeControls } from "../../../website/src/components/themes/Editor";

export default function Theme({
	settings,
	change,
}: {
	settings: ThemeSettings;
	change: (settings: ThemeSettings) => void;
}) {
	const measured = useMemo(
		() => measureThemes(createThemes(settings)),
		[settings],
	);
	return (
		<ThemeControls
			present={settings}
			edit={(_, next) => change({ ...settings, ...next })}
			measured={measured}
		/>
	);
}
