import { Redo, Undo } from "@lunarlabs/canvas-icons/react";
import {
	themes as builtIn,
	createThemes,
	exportTheme,
	fixContrast,
	importTheme,
	presets,
	type ThemeName,
	type ThemeSettings,
	themeNames,
} from "@lunarlabs/canvas-themes";
import { palette } from "@lunarlabs/canvas-tokens";
import { Button, IconButton, Radio, RadioGroup } from "@lunarlabs/canvas-ui";
import {
	type ChangeEvent,
	useDeferredValue,
	useEffect,
	useMemo,
	useReducer,
	useRef,
	useState,
} from "react";
import { startHistory, themeHistory } from "../../lib/themes/history";
import { themeLabel } from "../../lib/themes/roles";
import { decodeTheme, encodeTheme } from "../../lib/themes/share";
import { ContrastReport, measureThemes } from "./controls/Contrast";
import {
	ColorControls,
	type Edit,
	FontControls,
	ShapeControls,
	VariantControls,
} from "./controls/Controls";
import { RoleControls } from "./controls/Roles";
import { ExportPanel } from "./Export";
import { Pane } from "./preview/Pane";

const PARAMETER = "theme";
const MAX_FILE_SIZE = 1_000_000;
const URL_DELAY = 300;
const schemes = ["light", "dark"] as const;
const initial: ThemeSettings = presets[0] ?? { name: "canvas" };

const reasonOf = (error: unknown) =>
	error instanceof Error ? error.message : String(error);

const isTyping = (target: EventTarget | null) =>
	target instanceof HTMLElement &&
	target.matches(
		"textarea, input:not([type=range], [type=radio], [type=checkbox])",
	);

export default function Editor() {
	const [history, dispatch] = useReducer(themeHistory, initial, startHistory);
	const [notice, setNotice] = useState<{ text: string; failed?: boolean }>();
	const [shown, setShown] = useState<Record<string, ThemeName>>({
		light: "light",
		dark: "dark",
	});
	const [pane, setPane] = useState<"light" | "dark">("light");
	const [ready, setReady] = useState(false);
	const file = useRef<HTMLInputElement>(null);
	const { present } = history;
	const settings = useDeferredValue(present);

	const edit: Edit = (control, change) =>
		dispatch({ type: "edit", control, change, at: Date.now() });

	useEffect(() => {
		const shared = new URLSearchParams(location.search).get(PARAMETER);
		if (shared !== null)
			try {
				dispatch({ type: "replace", settings: decodeTheme(shared) });
			} catch (error) {
				setNotice({
					failed: true,
					text: `This link could not be opened: ${reasonOf(error)}. The default theme is shown.`,
				});
			}
		setReady(true);
	}, []);

	const link = useMemo(() => encodeTheme(present), [present]);
	useEffect(() => {
		if (!ready) return;
		const timer = setTimeout(() => {
			const url = new URL(location.href);
			if (link && present !== initial) url.searchParams.set(PARAMETER, link);
			else url.searchParams.delete(PARAMETER);
			window.history.replaceState(null, "", url);
		}, URL_DELAY);
		return () => clearTimeout(timer);
	}, [ready, link, present]);

	useEffect(() => {
		const press = (event: KeyboardEvent) => {
			if (!(event.ctrlKey || event.metaKey) || isTyping(event.target)) return;
			const key = event.key.toLowerCase();
			if (key !== "z" && key !== "y") return;
			event.preventDefault();
			dispatch({ type: key === "y" || event.shiftKey ? "redo" : "undo" });
		};
		document.addEventListener("keydown", press);
		return () => document.removeEventListener("keydown", press);
	}, []);

	const themes = useMemo(
		() => createThemes({ ...settings, variants: themeNames }),
		[settings],
	);
	const css = useMemo(
		() => exportTheme({ ...settings, variants: themeNames }, "css").content,
		[settings],
	);
	const measured = useMemo(() => {
		const included = new Set<ThemeName>([
			...schemes,
			...(settings.variants ?? []),
			...Object.values(shown),
		]);
		return measureThemes(themes.filter(({ base }) => included.has(base)));
	}, [themes, settings.variants, shown]);

	const failingIn = (name: ThemeName | undefined) =>
		measured
			.find(({ theme }) => theme.base === name)
			?.results.filter(({ passes }) => !passes).length ?? 0;

	const copyLink = async () => {
		if (!link) {
			setNotice({
				failed: true,
				text: "This theme has too many changed colours for a link. Export the tokens file instead.",
			});
			return;
		}
		const url = new URL(location.pathname, location.origin);
		url.searchParams.set(PARAMETER, link);
		try {
			await navigator.clipboard.writeText(url.href);
			setNotice({ text: "Link copied." });
		} catch {
			setNotice({
				failed: true,
				text: "The link could not be copied. Copy the page address instead.",
			});
		}
	};

	const open = async ({ currentTarget }: ChangeEvent<HTMLInputElement>) => {
		const [chosen] = currentTarget.files ?? [];
		if (!chosen) return;
		try {
			if (chosen.size > MAX_FILE_SIZE) throw new Error("it is over 1 MB");
			const { settings, changedTokens } = importTheme(await chosen.text());
			dispatch({ type: "replace", settings });
			setNotice({
				text:
					changedTokens.length > 0
						? `${chosen.name} opened. ${changedTokens.length} edited tokens were rebuilt from its settings, starting with ${changedTokens[0]}.`
						: `${chosen.name} opened.`,
			});
		} catch (error) {
			setNotice({
				failed: true,
				text: `${chosen.name} could not be opened: ${reasonOf(error)}`,
			});
		}
		if (file.current) file.current.value = "";
	};

	return (
		<>
			<div className="theme-actions">
				<fieldset aria-label="Start from a preset">
					{presets.map((preset) => (
						<button
							key={preset.name}
							type="button"
							aria-pressed={JSON.stringify(preset) === JSON.stringify(present)}
							onClick={() => dispatch({ type: "replace", settings: preset })}
						>
							<span
								className="theme-dot"
								style={{
									backgroundColor: preset.accent ?? palette.primary[600].hex,
								}}
							/>
							{themeLabel(preset.name)}
						</button>
					))}
				</fieldset>
				<IconButton
					aria-label="Undo"
					aria-keyshortcuts="Control+Z"
					disabled={history.past.length === 0}
					onClick={() => dispatch({ type: "undo" })}
				>
					<Undo />
				</IconButton>
				<IconButton
					aria-label="Redo"
					aria-keyshortcuts="Control+Shift+Z"
					disabled={history.future.length === 0}
					onClick={() => dispatch({ type: "redo" })}
				>
					<Redo />
				</IconButton>
				<input
					ref={file}
					type="file"
					accept=".json,application/json"
					hidden
					onChange={open}
				/>
				<Button variant="secondary" onClick={() => file.current?.click()}>
					Import
				</Button>
				<Button variant="secondary" onClick={copyLink}>
					Copy link
				</Button>
				<Button render={<a href="#export" />}>Export</Button>
			</div>
			<p
				className="theme-notice"
				role={notice?.failed ? "alert" : "status"}
				data-failed={notice?.failed}
			>
				{notice?.text}
			</p>
			<div className="theme-workspace">
				<a className="skip cv-button" href="#controls">
					Skip the preview
				</a>
				<div className="theme-preview">
					<RadioGroup
						aria-label="Shown preview"
						orientation="horizontal"
						className="theme-switch"
						value={pane}
						onValueChange={(next) => next && setPane(next)}
					>
						<Radio value="light">Light</Radio>
						<Radio value="dark">Dark</Radio>
					</RadioGroup>
					<div className="theme-panes" data-shown={pane}>
						{schemes.map((scheme) => (
							<Pane
								key={scheme}
								title={themeLabel(scheme)}
								names={themeNames.filter(
									(name) => builtIn[name].scheme === scheme,
								)}
								shown={shown[scheme] ?? scheme}
								onShow={(name) => setShown({ ...shown, [scheme]: name })}
								css={css}
								failing={failingIn(shown[scheme])}
							/>
						))}
					</div>
				</div>
				<ThemeControls present={present} edit={edit} measured={measured} />
			</div>
			<ExportPanel settings={settings} name={present.name} edit={edit} />
		</>
	);
}

export function ThemeControls({
	present,
	edit,
	measured,
}: {
	present: ThemeSettings;
	edit: Edit;
	measured: ReturnType<typeof measureThemes>;
}) {
	const fix = () => {
		const colors = Object.fromEntries(
			measured.flatMap(({ theme }) => {
				const own = present.colors?.[theme.base];
				const merged = { ...own, ...fixContrast(theme) };
				return Object.keys(merged).length > 0 ? [[theme.base, merged]] : [];
			}),
		);
		edit("fix", { colors: { ...present.colors, ...colors } });
	};

	return (
		<div className="theme-controls" id="controls" tabIndex={-1}>
			<ColorControls settings={present} edit={edit} />
			<ShapeControls settings={present} edit={edit} />
			<FontControls settings={present} edit={edit} />
			<RoleControls
				themes={measured.map(({ theme }) => theme)}
				colors={present.colors}
				edit={edit}
			/>
			<ContrastReport measured={measured} onFix={fix} />
			<VariantControls settings={present} edit={edit} />
		</div>
	);
}
