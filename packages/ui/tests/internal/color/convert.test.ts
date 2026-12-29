import { expect, test } from "bun:test";
import { formatColor, parseColor } from "../../../src/internal/color/convert";

const convert = (text: string, format: "hex" | "rgb" | "oklch" = "hex") => {
	const color = parseColor(text);
	return color && formatColor(color, format);
};

test("hex, rgb and oklch are read with and without opacity", () => {
	const cases = {
		"#0f766e": "#0f766e",
		"0F766E": "#0f766e",
		"#f80": "#ff8800",
		"#f808": "#ff880088",
		"#0f766e80": "#0f766e80",
		"rgb(15, 118, 110)": "#0f766e",
		"rgb(15 118 110)": "#0f766e",
		"rgba(15, 118, 110, 0.5)": "#0f766e80",
		"rgb(100% 0% 50% / 25%)": "#ff008040",
		"rgb(300 0 0)": "#ff0000",
		"oklch(1 0 0)": "#ffffff",
		"oklch(62.8% 0.2577 29.23)": "#ff0000",
		"oklch(0.628 0.2577 29.23 / 0.5)": "#ff000080",
	};
	for (const [text, hex] of Object.entries(cases))
		expect(convert(text), text).toBe(hex);
	for (const text of ["", "teal", "#12", "#12345", "rgb(1 2)", "rgb(. . .)"])
		expect(convert(text), text).toBeUndefined();
});

test("every format reads back to the same colour", () => {
	for (let step = 0; step < 4096; step += 7) {
		const digits = step.toString(16).padStart(3, "0");
		const hex = convert(`#${digits}`) as string;
		for (const format of ["hex", "rgb", "oklch"] as const)
			expect(convert(convert(hex, format) as string), hex).toBe(hex);
	}
	expect(convert("#0f766e", "rgb")).toBe("rgb(15 118 110)");
	expect(convert("#0f766e80", "rgb")).toBe("rgb(15 118 110 / 0.5)");
	expect(convert("#ff000080", "oklch")).toBe("oklch(0.628 0.2577 29.23 / 0.5)");
});
