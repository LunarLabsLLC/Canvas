import { type IconName, type IconVariant, icons, styles } from "./index.js";

if (typeof customElements !== "undefined" && !customElements.get("cv-icon")) {
	customElements.define(
		"cv-icon",
		class extends HTMLElement {
			static observedAttributes = [
				"name",
				"variant",
				"size",
				"color",
				"stroke-width",
				"rotate",
				"title",
			];

			connectedCallback() {
				this.render();
			}

			attributeChangedCallback() {
				if (this.isConnected) this.render();
			}

			private render() {
				const root = this.shadowRoot ?? this.attachShadow({ mode: "open" });
				const name = this.getAttribute("name") as IconName;
				const variant = (this.getAttribute("variant") ??
					"linear") as IconVariant;
				if (!Object.hasOwn(icons, name) || !styles.includes(variant)) {
					root.replaceChildren();
					return;
				}
				const svg = new DOMParser().parseFromString(
					icons[name][variant],
					"image/svg+xml",
				).documentElement;
				const size = this.getAttribute("size") ?? "24";
				svg.setAttribute("width", size);
				svg.setAttribute("height", size);
				for (const attr of ["color", "stroke-width"]) {
					const value = this.getAttribute(attr);
					if (value) svg.setAttribute(attr, value);
				}
				svg.style.transform = `rotate(${Number(this.getAttribute("rotate"))}deg)`;
				if (this.title) {
					svg.setAttribute("role", "img");
					svg.setAttribute("aria-label", this.title);
				} else {
					svg.setAttribute("aria-hidden", "true");
				}
				root.replaceChildren(svg);
			}
		},
	);
}
