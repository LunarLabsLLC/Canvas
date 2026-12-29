import { afterEach, beforeEach, expect, mock, spyOn, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldLabel,
} from "../../src/forms/field";
import { FileUpload } from "../../src/forms/file-upload";
import { expectAccessible } from "../support/axe";
import { formOf } from "../support/form";

const file = (name: string, size = 10, type = "") =>
	new File([new Uint8Array(size)], name, { type, lastModified: 1 });

const input = () => screen.getByLabelText<HTMLInputElement>(/Attachments/);
const zone = () => document.querySelector(".cv-upload-zone") as HTMLElement;
const names = () =>
	[...document.querySelectorAll(".cv-upload-name")].map(
		({ textContent }) => textContent,
	);
const metas = () =>
	[...document.querySelectorAll(".cv-upload-meta")].map(
		({ textContent }) => textContent,
	);
const pick = (...files: File[]) => {
	const transfer = new DataTransfer();
	for (const file of files) transfer.items.add(file);
	input().files = transfer.files;
	fireEvent.change(input());
};

const drop = (...files: (File | "folder")[]) => {
	const items = files.map((item) => ({
		webkitGetAsEntry: () => ({ isDirectory: item === "folder" }),
		getAsFile: () => (item === "folder" ? file("folder") : item),
	}));
	const dataTransfer = { types: ["Files"], items };
	fireEvent.dragOver(zone(), { dataTransfer });
	expect(zone().dataset.dragging).toBe("");
	fireEvent.drop(zone(), { dataTransfer });
	expect(zone().dataset.dragging).toBeUndefined();
};

let made: string[] = [];
beforeEach(() => {
	made = [];
	spyOn(URL, "createObjectURL").mockImplementation((source) => {
		made.push(`blob:${(source as File).name}`);
		return made.at(-1) ?? "";
	});
	spyOn(URL, "revokeObjectURL").mockImplementation((url) => {
		made = made.filter((other) => other !== url);
	});
});
afterEach(() => {
	mock.restore();
});

test("picked and dropped files are listed, announced and submitted", async () => {
	const change = mock();
	render(
		<form>
			<Field name="files">
				<FieldLabel>Attachments</FieldLabel>
				<FileUpload
					locale="en-US"
					onValueChange={(files, { reason }) =>
						change(
							files.map(({ name }) => name),
							reason,
						)
					}
				/>
				<FieldDescription>Up to 5 MB.</FieldDescription>
			</Field>
		</form>,
	);
	expect(input().multiple).toBe(true);
	await expectAccessible();
	pick(file("a.txt", 1500), file("b.txt"));
	expect(change).toHaveBeenLastCalledWith(["a.txt", "b.txt"], "file-pick");
	expect(metas()).toEqual(["1.5 kB", "0.1 kB"]);
	expect(screen.getByText("a.txt, b.txt added")).toBeDefined();
	drop(file("c.txt"), "folder", file("a.txt", 1500));
	expect(change).toHaveBeenLastCalledWith(
		["a.txt", "b.txt", "c.txt"],
		"file-drop",
	);
	expect([...(input().files ?? [])].map(({ name }) => name)).toEqual(names());
	await expectAccessible();
});

test("files that break a rule are refused with their reason", async () => {
	const reject = mock();
	render(
		<FileUpload
			aria-label="Attachments"
			locale="en-US"
			accept="image/*, .PDF"
			maxFiles={2}
			maxSize={2_000_000}
			onReject={(rejections) =>
				reject(rejections.map(({ file, reason }) => [file.name, reason]))
			}
		/>,
	);
	pick(
		file("a.pdf"),
		file("notes.txt", 10, "text/plain"),
		file("huge.png", 2_000_001, "image/png"),
		file("b.png", 10, "image/png"),
		file("c.pdf"),
	);
	expect(names()).toEqual(["a.pdf", "b.png"]);
	expect(reject).toHaveBeenCalledWith([
		["notes.txt", "type"],
		["huge.png", "size"],
		["c.pdf", "count"],
	]);
	const alert = screen.getByRole("alert");
	expect([...alert.children].map(({ textContent }) => textContent)).toEqual([
		"notes.txt is not an accepted file type",
		"huge.png is larger than 2 MB",
		"c.pdf was left out. The limit is 2",
	]);
	expect(input().validity.valid).toBe(true);
	await expectAccessible();
	await userEvent.click(screen.getByRole("button", { name: "Remove a.pdf" }));
	expect(screen.queryByRole("alert")).toBeNull();
});

test("a single file replaces the one before", async () => {
	render(<FileUpload aria-label="Attachments" maxFiles={1} />);
	expect(input().multiple).toBe(false);
	pick(file("a.txt"));
	pick(file("b.txt"));
	expect(names()).toEqual(["b.txt"]);
});

test("removing a file moves focus to the next remove button", async () => {
	render(
		<FileUpload
			aria-label="Attachments"
			defaultValue={["a", "b", "c"].map((name) => file(name))}
		/>,
	);
	const focused = () => document.activeElement?.getAttribute("aria-label");
	await userEvent.click(screen.getByRole("button", { name: "Remove b" }));
	expect(focused()).toBe("Remove c");
	expect(screen.getByText("b removed")).toBeDefined();
	await userEvent.keyboard("{Enter}");
	expect(focused()).toBe("Remove a");
	await userEvent.keyboard("{Enter}");
	expect(document.activeElement).toBe(input());
	expect(names()).toEqual([]);
});

test("the caller drives progress, errors and completion", async () => {
	const files = ["a", "b", "c", "d"].map((name) => file(name, 1000));
	const [a, b, c] = files;
	const { rerender } = render(
		<FileUpload aria-label="Attachments" locale="en-US" value={files} />,
	);
	expect(metas()).toEqual(["1 kB", "1 kB", "1 kB", "1 kB"]);
	const states = new Map([
		[a, { progress: 40 }],
		[b, { progress: 100 }],
		[c, { progress: 70, error: "The connection was lost" }],
	]);
	rerender(
		<FileUpload
			aria-label="Attachments"
			locale="en-US"
			value={files}
			getFileState={(file) => states.get(file)}
		/>,
	);
	expect(metas()).toEqual([
		"1 kB · 40%",
		"1 kB · Uploaded",
		"The connection was lost",
		"1 kB",
	]);
	const bar = screen.getByRole("progressbar", { name: "a" });
	expect(bar.getAttribute("aria-valuenow")).toBe("40");
	expect(screen.getByText("b: Uploaded")).toBeDefined();
	expect(screen.getByText("c: The connection was lost")).toBeDefined();
	await expectAccessible();
});

test("image previews are released with their file", async () => {
	const { unmount } = render(
		<FileUpload
			aria-label="Attachments"
			defaultValue={[file("a.png", 10, "image/png"), file("b.pdf")]}
		/>,
	);
	const image = () => document.querySelector("img");
	expect(image()?.src).toBe("blob:a.png");
	expect(image()?.alt).toBe("");
	expect(made).toEqual(["blob:a.png"]);
	fireEvent.error(image() as Element);
	expect(image()).toBeNull();
	unmount();
	expect(made).toEqual([]);
});

test("required, reset and disabled follow the form", async () => {
	const { rerender } = render(
		<form>
			<Field name="files">
				<FieldLabel>Attachments</FieldLabel>
				<FileUpload required />
				<FieldError />
			</Field>
		</form>,
	);
	const error = () => document.querySelector(".cv-field-error");
	await act(async () => formOf(input()).checkValidity());
	expect(error()?.textContent).not.toBe("");
	pick(file("a.txt"));
	expect(names()).toEqual(["a.txt"]);
	expect(error()).toBeNull();
	await act(async () => formOf(input()).reset());
	expect(names()).toEqual([]);
	rerender(
		<Field disabled>
			<FieldLabel>Attachments</FieldLabel>
			<FileUpload value={[file("a.txt")]} />
		</Field>,
	);
	expect(input().disabled).toBe(true);
	expect(screen.queryByRole("button")).toBeNull();
	const dataTransfer = { types: ["Files"], items: [] };
	fireEvent.dragOver(zone(), { dataTransfer });
	expect(zone().dataset.dragging).toBeUndefined();
	await expectAccessible();
});
