import {
	Button,
	CommandPalette,
	CommandPaletteContent,
	CommandPaletteTrigger,
	Dialog,
	DialogClose,
	DialogContent,
	DialogTitle,
	DialogTrigger,
	IconButton,
	Kbd,
	useCommandShortcut,
} from "@lunarlabs/canvas-ui";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { catalog, recipe, type Tool, tools } from "./config/catalog";
import { load, open } from "./config/load";
import { type Config, encode, select } from "./config/share";
import Inspector from "./controls/Inspector";
import type { Format } from "./export/files/file";
import Source from "./export/SourcePanel";
import Viewport from "./preview/Viewport";
import {
	ChevronDown,
	Close,
	Command,
	Download,
	Droplet,
	Grid,
	Layers,
	Link,
	Moon,
	Sun,
	Waveform,
} from "./shell/icons";
import Library from "./shell/Library";

const apple = /mac|iphone|ipad|ipod/i.test(navigator.platform);
const icons = {
	Components: Layers,
	Themes: Droplet,
	Motion: Waveform,
	Icons: Grid,
};
const first = {
	Components: "button",
	Themes: "canvas",
	Motion: "spring",
	Icons: "layers",
};

async function initial() {
	const config = select("Components", "button");
	config.dark = document.documentElement.dataset.theme === "dark";
	if (matchMedia("(max-width: 720px)").matches) config.frame = "Phone";
	if (location.hash)
		try {
			return { config: await open(location.hash.slice(1)), notice: "" };
		} catch (error) {
			return {
				config,
				notice:
					error instanceof Error
						? `${error.message}. Showing Button.`
						: "Invalid Studio link.",
			};
		}
	return { config, notice: "" };
}

const start = await initial();

export default function Studio() {
	const [config, setConfig] = useState(start.config);
	const [notice, setNotice] = useState(start.notice);
	const [commands, setCommands] = useState(false);
	const [picking, setPicking] = useState(false);
	const [, setLoaded] = useState(false);
	const previous = useRef<
		Partial<Record<Tool, Pick<Config, "name" | "values">>>
	>({});
	const [exporting, setExporting] = useState(false);
	const [preferred, onFormatChange] = useState<Format>();
	const source = { config, preferred, onFormatChange };
	const { tool, name, dark, theme } = config;
	const item = recipe(tool, name);
	const encoded = encode(config);
	useEffect(() => {
		document.documentElement.dataset.theme = dark ? "dark" : "light";
	}, [dark]);
	useEffect(() => {
		const timer = setTimeout(
			() => history.replaceState(null, "", `#${encoded}`),
			200,
		);
		return () => clearTimeout(timer);
	}, [encoded]);
	useEffect(() => {
		if (!notice) return;
		const timer = setTimeout(() => setNotice(""), 4800);
		return () => clearTimeout(timer);
	}, [notice]);

	const edit = (patch: Partial<Config>) => {
		const next = { ...config, ...patch };
		try {
			encode(next);
			if (next.tool !== tool)
				previous.current[tool] = { name, values: config.values };
			setConfig(next);
		} catch {
			setNotice(
				"This change exceeds the link limit. Export the current settings first.",
			);
		}
	};
	const show = (next: Tool, id?: string) => {
		if (!id && next === tool) return;
		const last = previous.current[next];
		if (next === "Icons" && id && tool === next) edit({ name: id });
		else if (next === "Themes" && !id)
			edit({
				tool: next,
				name: catalog.Themes.some((item) => item.name === theme.name)
					? theme.name
					: "canvas",
				values: {},
			});
		else if (!id && last) edit({ tool: next, ...last });
		else edit(select(next, id ?? first[next], config));
	};
	const latest = useRef(show);
	useLayoutEffect(() => {
		latest.current = show;
	});
	const request = useRef(0);
	const choose = (next: Tool, id?: string) => {
		const current = ++request.current;
		if (catalog[next].length) show(next, id);
		else
			load(next).then(
				() => {
					if (current === request.current) latest.current(next, id);
				},
				() =>
					setNotice(`Could not load ${next}. Check your connection and retry.`),
			);
	};
	useEffect(() => {
		if (!commands) return;
		Promise.all(tools.map(load)).then(
			() => setLoaded(true),
			() =>
				setNotice(
					"Could not load every tool. Check your connection and retry.",
				),
		);
	}, [commands]);
	const shareRequest = useRef(0);
	const share = async () => {
		const current = ++shareRequest.current;
		const url = new URL(location.pathname, location.origin);
		url.hash = encoded;
		history.replaceState(null, "", url);
		let message = "Studio link copied.";
		try {
			await navigator.clipboard.writeText(url.href);
		} catch {
			message = "Clipboard unavailable. Copy the address from your browser.";
		}
		if (current !== shareRequest.current) return;
		if (notice !== message) return setNotice(message);
		setNotice("");
		await new Promise((resolve) => setTimeout(resolve, 100));
		if (current === shareRequest.current) setNotice((next) => next || message);
	};
	useCommandShortcut(() => {
		if (!exporting) setCommands(true);
	});
	useCommandShortcut(() => {
		if (!commands) setExporting(true);
	}, "mod+shift+e");
	useCommandShortcut(() => {
		if (!commands && !exporting) void share();
	}, "mod+s");
	const actions = [
		{
			id: "export",
			label: "Export source",
			shortcut: "mod+shift+e",
			onSelect: () => setExporting(true),
		},
		{
			id: "share",
			label: "Copy Studio link",
			shortcut: "mod+s",
			onSelect: share,
		},
		{
			id: "appearance",
			label: `Use ${dark ? "light" : "dark"} mode`,
			onSelect: () => edit({ dark: !dark }),
		},
	];
	return (
		<div className="studio">
			<button
				type="button"
				className="skip"
				onClick={() =>
					document.querySelector<HTMLElement>(".inspector")?.focus()
				}
			>
				Skip to inspector
			</button>
			<header className="studio-header">
				<h1>
					<a href="/">
						<img src="/favicon.svg" alt="" width="28" height="28" />
						Canvas <span>Studio</span>
					</a>
				</h1>
				<nav aria-label="Tools">
					{tools.map((key) => {
						const Icon = icons[key];
						return (
							<button
								type="button"
								key={key}
								aria-pressed={tool === key}
								onClick={() => choose(key)}
							>
								<Icon size={16} />
								{key}
							</button>
						);
					})}
				</nav>
				<div className="actions">
					<CommandPalette
						open={commands}
						onOpenChange={(open) => {
							setCommands(open);
							if (!open) setPicking(false);
						}}
					>
						<CommandPaletteTrigger
							aria-label={
								apple ? "Command palette ⌘ K" : "Command palette Ctrl K"
							}
							aria-keyshortcuts={apple ? "Meta+K" : "Control+K"}
							title="Command palette"
							className="command"
						>
							<Command className={apple ? "" : "compact-command"} size={16} />
							{!apple && <Kbd>Ctrl</Kbd>} <Kbd>K</Kbd>
						</CommandPaletteTrigger>
						<CommandPaletteContent
							placeholder={
								picking
									? `Search ${tool.toLowerCase()}`
									: "Find a tool, component or action"
							}
							items={
								commands
									? [
											...(picking
												? []
												: [
														{
															type: "group" as const,
															label: "Actions",
															items: actions,
														},
													]),
											...(picking ? [tool] : tools).map((group) => ({
												type: "group" as const,
												label: group,
												items: catalog[group].map((entry) => ({
													id: group + entry.name,
													label: entry.title,
													keywords: [group, entry.name],
													onSelect: () => choose(group, entry.name),
												})),
											})),
										]
									: []
							}
						/>
					</CommandPalette>
					<IconButton
						aria-label={`Use ${dark ? "light" : "dark"} mode`}
						size="sm"
						title="Appearance"
						onClick={() => edit({ dark: !dark })}
					>
						{dark ? <Sun /> : <Moon />}
					</IconButton>
					<Button
						variant="ghost"
						aria-label="Share"
						title="Copy Studio link"
						size="sm"
						onClick={share}
					>
						<Link />
						<span>Share</span>
					</Button>
					<Dialog open={exporting} onOpenChange={setExporting}>
						<DialogTrigger render={<Button size="sm" />}>
							<Download />
							Export
						</DialogTrigger>
						<DialogContent size="lg" className="studio-export">
							<div className="panel-heading">
								<DialogTitle>Export {item.title}</DialogTitle>
								<DialogClose render={<IconButton aria-label="Close export" />}>
									<Close />
								</DialogClose>
							</div>
							<Source key={tool} {...source} expanded />
						</DialogContent>
					</Dialog>
				</div>
			</header>
			<main>
				<Library
					key={`library-${tool}`}
					tool={tool}
					name={name}
					choose={(id) => choose(tool, id)}
				/>
				<button
					type="button"
					className="mobile-picker"
					onClick={() => {
						setPicking(true);
						setCommands(true);
					}}
				>
					{item.title}
					<ChevronDown size={16} />
				</button>
				<Viewport
					key={`preview-${tool}`}
					tool={tool}
					frame={config.frame}
					choose={(frame) => edit({ frame })}
					encoded={encoded}
					name={name}
				/>
				<Inspector
					key={tool + name}
					config={config}
					item={item}
					edit={edit}
					editTheme={() => choose("Themes")}
				/>
				<Source key={tool} {...source} />
			</main>
			<output className="notice" aria-live="polite">
				{notice}
			</output>
		</div>
	);
}
