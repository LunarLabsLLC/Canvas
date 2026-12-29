const feedback = document.querySelector<HTMLOutputElement>(".feedback");
let timer: ReturnType<typeof setTimeout>;
document.addEventListener("click", async (event) => {
	if (!(event.target instanceof Element) || !feedback) return;
	const button = event.target.closest<HTMLElement>("[data-copy]");
	const value = button?.dataset.copy;
	if (!value) return;
	try {
		await navigator.clipboard.writeText(value);
		feedback.textContent =
			value.startsWith("#") && value.length === 7
				? `Copied ${value}`
				: "Copied to clipboard";
	} catch {
		feedback.textContent = "Clipboard unavailable. Copy the text manually.";
	}
	clearTimeout(timer);
	timer = setTimeout(() => {
		feedback.textContent = "";
	}, 2400);
});
