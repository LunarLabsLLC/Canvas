import { exportTheme } from "@lunarlabs/canvas-themes";
import { Fragment, type ReactNode, useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import { type Config, decode } from "../../config/share";
import { outline } from "./bounds";
import { watchFonts } from "./fonts";
import { listen, reply } from "./messages";

function Dimensions({ host }: { host: HTMLElement }) {
	useLayoutEffect(() => outline(host), [host]);
	return null;
}

function Fonts() {
	useLayoutEffect(watchFonts, []);
	return null;
}

export function mount(
	render: (config: Config) => ReactNode | Promise<ReactNode>,
) {
	const host = document.querySelector("main");
	const style = document.getElementById("theme");
	if (host && style && window.parent !== window) {
		const root = createRoot(host);
		let latest = 0;
		const receive = async (encoded: string) => {
			let revision: number | undefined;
			try {
				const config = decode(encoded);
				if (!location.pathname.endsWith(`/${config.tool}.html`))
					throw new Error("Unexpected preview tool");
				revision = ++latest;
				const content = await render(config);
				if (revision !== latest) return;
				document.documentElement.dataset.theme = config.dark ? "dark" : "light";
				style.textContent = exportTheme(config.theme, "css").content;
				host.dataset.tool = config.tool;
				root.render(
					<Fragment key={revision}>
						{content}
						{location.search === "?measure" && <Dimensions host={host} />}
						<Fonts />
					</Fragment>,
				);
				reply("ready");
			} catch {
				if (revision === undefined || revision === latest) reply("error");
			}
		};
		listen(receive);
		const pending =
			document.querySelector<HTMLElement>("#first")?.dataset.pending;
		if (pending !== undefined) receive(pending);
		document.addEventListener("click", (event) => {
			if (event.target instanceof Element && event.target.closest("a"))
				event.preventDefault();
		});
	}
}
