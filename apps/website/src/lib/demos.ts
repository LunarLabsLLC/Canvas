const find = <T extends Element = HTMLElement>(
	from: Element,
	selector: string,
) => from.querySelector<T>(selector);

const items = "[role=menuitem], [role=option], [role=tab]";

function selectTab(tab: HTMLElement) {
	const tabs = tab.closest(".cv-tabs");
	if (!tabs) return;
	tab.scrollIntoView({ block: "nearest", inline: "nearest" });
	for (const other of tabs.querySelectorAll<HTMLElement>("[role=tab]")) {
		other.setAttribute("aria-selected", String(other === tab));
		other.tabIndex = other === tab ? 0 : -1;
		const panel = find(tabs, `#${other.getAttribute("aria-controls")}`);
		if (panel) panel.hidden = other !== tab;
	}
	placeIndicator(tabs);
}

function placeIndicator(tabs: Element) {
	const list = find(tabs, ".cv-tabs-list");
	const tab = find(tabs, "[aria-selected=true]");
	list?.style.setProperty("--active-tab-left", `${tab?.offsetLeft}px`);
	list?.style.setProperty("--active-tab-width", `${tab?.offsetWidth}px`);
}

function choose(item: HTMLElement) {
	if (item.role === "tab") return selectTab(item);
	const popup = item.closest<HTMLElement>("[popover]");
	if (!popup) return;
	if (item.role === "option") {
		for (const option of popup.querySelectorAll("[role=option]"))
			option.setAttribute("aria-selected", String(option === item));
		const value = find(popup.parentElement ?? popup, ".cv-select > span");
		if (value) value.textContent = item.textContent;
	}
	popup.hidePopover();
}

function command(stage: Element, button: Element) {
	const dialog = find<HTMLDialogElement>(
		stage,
		`dialog#${button.getAttribute("commandfor")}`,
	);
	if (button.getAttribute("command") === "close") dialog?.close();
	else dialog?.showModal();
}

function placeBelow(stage: Element, popup: HTMLElement) {
	const button = find(stage, `[popovertarget="${popup.id}"]`);
	if (!button) return;
	const { left, bottom, width } = button.getBoundingClientRect();
	const centred = !popup.getAttribute("style")?.includes("span-inline-end");
	const margin = Number.parseFloat(getComputedStyle(popup).marginLeft);
	const x = centred ? left + width / 2 - margin : left;
	popup.style.inset = `${bottom}px auto auto ${x}px`;
	popup.style.translate = centred ? "-50%" : "none";
}

function slide(input: HTMLInputElement) {
	const slider = input.closest(".cv-slider");
	if (!slider) return;
	const fill = find(slider, ".cv-slider-fill");
	const thumb = find(slider, ".cv-slider-thumb");
	const value = find(slider, ".cv-slider-value");
	if (fill) fill.style.width = `${input.value}%`;
	if (thumb) thumb.style.insetInlineStart = `${input.value}%`;
	if (value) value.textContent = input.value;
}

function fillSlots(input: HTMLInputElement) {
	const otp = input.closest(".cv-otp");
	if (!otp) return;
	const slots = otp.querySelectorAll(".cv-otp-slot");
	const focused = document.activeElement === input;
	const active = Math.min(input.value.length, slots.length - 1);
	slots.forEach((slot, index) => {
		slot.textContent = input.value[index] ?? "";
		slot.toggleAttribute("data-active", focused && index === active);
		slot.toggleAttribute(
			"data-fake-caret",
			focused && index === input.value.length,
		);
	});
}

function drag(event: PointerEvent) {
	const control = event.currentTarget;
	if (!(control instanceof HTMLElement) || event.buttons !== 1) return;
	const input = find<HTMLInputElement>(control, "input");
	const track = find(control, ".cv-slider-track");
	if (!input || !track) return;
	const { left, width } = track.getBoundingClientRect();
	input.value = String(((event.clientX - left) / width) * 100);
	slide(input);
	input.focus();
	control.setPointerCapture(event.pointerId);
	event.preventDefault();
}

export function wireDemos(stage: HTMLElement) {
	stage.addEventListener("click", (event) => {
		if (!(event.target instanceof Element)) return;
		const item = event.target.closest<HTMLElement>(items);
		if (item) choose(item);
		const invoker = event.target.closest("button[commandfor]");
		if (invoker && !("commandForElement" in invoker)) command(stage, invoker);
		const page = event.target.closest(".cv-pagination a");
		if (page) {
			event.preventDefault();
			find(stage, ".cv-pagination [aria-current]")?.removeAttribute(
				"aria-current",
			);
			page.setAttribute("aria-current", "page");
		}
		const toggle = event.target.closest(".cv-affix [aria-pressed]");
		if (toggle) {
			const shown = toggle.getAttribute("aria-pressed") !== "true";
			toggle.setAttribute("aria-pressed", String(shown));
			const input = toggle.parentElement?.querySelector("input");
			if (input) input.type = shown ? "text" : "password";
		}
	});
	stage.addEventListener("keydown", (event) => {
		const item = event.target;
		if (!(item instanceof HTMLElement) || !item.matches(items)) return;
		if (item.role !== "tab" && (event.key === "Enter" || event.key === " ")) {
			event.preventDefault();
			item.click();
		}
		const [back, next] =
			item.role === "tab"
				? ["ArrowLeft", "ArrowRight"]
				: ["ArrowUp", "ArrowDown"];
		if (event.key !== back && event.key !== next) return;
		event.preventDefault();
		const group = item.parentElement;
		if (!group) return;
		const all = [...group.querySelectorAll<HTMLElement>(items)];
		const step = event.key === next ? 1 : -1;
		const target = all[(all.indexOf(item) + step + all.length) % all.length];
		target?.focus();
		if (target?.role === "tab") selectTab(target);
	});
	for (const popup of stage.querySelectorAll<HTMLElement>(
		"[role=menu], [role=listbox]",
	))
		popup.addEventListener("toggle", () => {
			if (popup.matches(":popover-open")) find(popup, items)?.focus();
		});
	if (!CSS.supports("position-area", "block-end"))
		for (const popup of stage.querySelectorAll<HTMLElement>(
			'[popover][style*="position-area"]',
		))
			popup.addEventListener("beforetoggle", () => placeBelow(stage, popup));
	for (const type of ["input", "focusin", "focusout"])
		stage.addEventListener(type, ({ target }) => {
			if (!(target instanceof HTMLInputElement)) return;
			if (target.type === "range") slide(target);
			else fillSlots(target);
		});
	for (const control of stage.querySelectorAll<HTMLElement>(
		".cv-slider-control",
	)) {
		control.addEventListener("pointerdown", drag);
		control.addEventListener("pointermove", drag);
	}
	for (const { parentElement: tabs } of stage.querySelectorAll(".cv-tabs-list"))
		if (tabs) new ResizeObserver(() => placeIndicator(tabs)).observe(tabs);
}
