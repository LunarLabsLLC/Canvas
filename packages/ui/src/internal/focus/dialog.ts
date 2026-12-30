export function openTextDialog(
	dialog: HTMLDialogElement,
	field: HTMLInputElement | HTMLTextAreaElement,
	select = false,
) {
	const autofocus = dialog.autofocus;
	dialog.autofocus = true;
	dialog.showModal();
	dialog.autofocus = autofocus;
	if (!dialog.contains(document.activeElement))
		dialog.focus({ preventScroll: true });
	if (document.activeElement === dialog) {
		requestAnimationFrame(() => {
			if (
				!dialog.open ||
				document.activeElement !== dialog ||
				!dialog.contains(field)
			)
				return;
			field.focus({ preventScroll: true });
			if (select) field.select();
		});
	} else if (select && document.activeElement === field) field.select();
}
