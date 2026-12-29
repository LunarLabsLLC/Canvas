import { outline } from "./bounds";
import { loadFonts } from "./fonts";
import { listen, reply } from "./messages";

const host = document.querySelector("main");
const first = document.querySelector<HTMLTemplateElement>("#first");
const starts = first?.dataset.configs?.split(" ");
if (host && first && starts && window.parent !== window) {
	const stop = listen((encoded) => {
		const start = starts.indexOf(encoded);
		const loading = first.dataset.pending !== undefined;
		if (!loading && start !== -1) {
			document.documentElement.dataset.theme = start % 2 ? "dark" : "light";
			host.dataset.tool = "Components";
			loadFonts(undefined);
			host.replaceChildren(first.content.cloneNode(true));
			if (location.search === "?measure") outline(host);
			reply("ready");
			return;
		}
		first.dataset.pending = encoded;
		if (loading) return;
		const script = document.createElement("script");
		script.src = "Components.js";
		script.onload = stop;
		script.onerror = () => {
			delete first.dataset.pending;
			script.remove();
			reply("error");
		};
		document.head.append(script);
	});
}
