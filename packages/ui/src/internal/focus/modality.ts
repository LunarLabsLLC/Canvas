let keyboard = true;
let watching = false;

export const byKeyboard = () => keyboard;

export function watchModality() {
	if (watching) return;
	watching = true;
	const track = ({ type }: Event) => {
		keyboard = type === "keydown";
	};
	document.addEventListener("keydown", track, true);
	document.addEventListener("pointerdown", track, true);
}
