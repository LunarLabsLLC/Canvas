import { expect, test } from "bun:test";
import { act, render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { MotionConfig, Presence } from "../../src/react";

test("renders initial presence on the server", () => {
	const markup = renderToString(
		<MotionConfig quality="low">
			<Presence show>Ready</Presence>
			<Presence show={false}>Hidden</Presence>
		</MotionConfig>,
	);
	expect(markup).toContain("Ready");
	expect(markup).not.toContain("Hidden");
});

test("an interrupted exit does not remove a reopened child", async () => {
	const demo = (show: boolean) => <Presence show={show}>Notice</Presence>;
	const app = render(demo(true));
	const el = app.getByText("Notice");
	let finish: () => void = () => {};
	Object.defineProperty(el, "animate", {
		value: () => ({
			finished: new Promise<void>((resolve) => {
				finish = resolve;
			}),
			cancel: () => {},
			finish: () => finish(),
		}),
	});
	app.rerender(demo(false));
	const first = finish;
	expect(app.queryByText("Notice")).toBe(el);
	app.rerender(demo(true));
	await act(async () => first());
	expect(app.queryByText("Notice")).toBe(el);
	app.rerender(demo(false));
	await act(async () => finish());
	expect(app.queryByText("Notice")).toBeNull();
	app.unmount();
});
