import { exportTheme } from "@lunarlabs/canvas-themes";
import { Fragment, type ReactNode, useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import { fontChoices } from "../../../website/src/lib/themes/fonts";
import { type Config, decode } from "../config/share";

function Dimensions({ host }: { host: HTMLElement }) {
	useLayoutEffect(() => {
		const target = host.firstElementChild;
		if (!target || host.childElementCount !== 1) return;
		const bounds = document.createElement("div");
		bounds.className = "bounds";
		bounds.setAttribute("aria-hidden", "true");
		document.body.append(bounds);
		const observer = new ResizeObserver(() => {
			const { left, top, width, height } = target.getBoundingClientRect();
			bounds.hidden =
				!width ||
				!height ||
				width > window.innerWidth - 32 ||
				height > window.innerHeight - 96;
			Object.assign(bounds.style, {
				left: `${left + scrollX}px`,
				top: `${top + scrollY}px`,
				width: `${width}px`,
				height: `${height}px`,
			});
			bounds.dataset.size = `${Math.round(width)} × ${Math.round(height)}`;
		});
		observer.observe(target);
		observer.observe(host);
		return () => {
			observer.disconnect();
			bounds.remove();
		};
	}, [host]);
	return null;
}

export function mount(render: (config: Config) => ReactNode) {
	const host = document.querySelector("main");
	const style = document.getElementById("theme");
	if (host && style && window.parent !== window) {
		const root = createRoot(host);
		let revision = 0;
		window.addEventListener("message", (event) => {
			if (
				event.source !== window.parent ||
				event.origin !== location.origin ||
				typeof event.data !== "string"
			)
				return;
			try {
				const config = decode(event.data);
				if (!location.pathname.endsWith(`/${config.tool}.html`))
					throw new Error("Unexpected preview tool");
				document.documentElement.dataset.theme = config.dark ? "dark" : "light";
				style.textContent = exportTheme(config.theme, "css").content;
				host.dataset.tool = config.tool;
				for (const role of ["body", "heading", "mono"] as const) {
					const font = config.theme.fonts?.[role]?.[0];
					const choices = fontChoices[role];
					const choice = font
						? choices.find((item) => item.label === font)
						: choices[0];
					if (!choice?.source || document.getElementById(choice.source))
						continue;
					const link = document.createElement("link");
					link.id = choice.source;
					link.rel = "stylesheet";
					link.href = `${choice.source}.css`;
					document.head.append(link);
				}
				root.render(
					<Fragment key={++revision}>
						{render(config)}
						{location.search === "?measure" && <Dimensions host={host} />}
					</Fragment>,
				);
				window.parent.postMessage("studio:ready", location.origin);
			} catch {
				window.parent.postMessage("studio:error", location.origin);
			}
		});
		document.addEventListener("click", (event) => {
			if (event.target instanceof Element && event.target.closest("a"))
				event.preventDefault();
		});
	}
}
