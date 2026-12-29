"use client";

import {
	type ChangeEvent,
	type DragEvent,
	type ReactNode,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import { IconButton } from "../foundations/icon-button.js";
import { Progress } from "../foundations/progress.js";
import { useFormEvent, useRevalidation } from "../internal/form/events.js";
import { useFieldControl } from "../internal/form/field.js";
import { usePageLocale } from "../internal/form/locale.js";
import { LiveRegion } from "../internal/live/region.js";
import { type ChangeHandler, useControlled } from "../internal/state/change.js";
import {
	addFiles,
	droppedFiles,
	type FileLimits,
	type FileRejection,
	fillInput,
	keyOf,
	sizeText,
} from "../internal/upload/files.js";
import { FilePreview } from "../internal/upload/preview.js";
import { cx, type PartProps } from "../lib/props.js";

export type {
	FileRejection,
	RejectionReason,
} from "../internal/upload/files.js";

type UploadReason = "file-pick" | "file-drop" | "file-remove" | "reset";

export interface FileState {
	progress?: number;
	error?: string;
}

const english = {
	uploaded: "Uploaded",
	added: (names: string) => `${names} added`,
	remove: (name: string) => `Remove ${name}`,
	removed: (name: string) => `${name} removed`,
	type: (name: string) => `${name} is not an accepted file type`,
	size: (name: string, limit: string) => `${name} is larger than ${limit}`,
	count: (name: string, limit: string) =>
		`${name} was left out. The limit is ${limit}`,
};

export type FileUploadLabels = typeof english;

export type FileUploadProps = Omit<PartProps<"div">, "defaultValue"> &
	FileLimits & {
		value?: File[];
		defaultValue?: File[];
		onValueChange?: ChangeHandler<File[], UploadReason>;
		onReject?: (rejections: FileRejection[]) => void;
		getFileState?: (file: File) => FileState | undefined;
		labels?: Partial<FileUploadLabels>;
		children?: ReactNode;
		disabled?: boolean;
		required?: boolean;
		name?: string;
		form?: string;
		locale?: string;
	};

const none: File[] = [];

export function FileUpload({
	value: controlled,
	defaultValue: ownDefault,
	onValueChange,
	onReject,
	getFileState,
	accept,
	maxFiles,
	maxSize,
	labels: ownLabels,
	locale: ownLocale,
	disabled: ownDisabled,
	required,
	name: ownName,
	form,
	id: ownId,
	"aria-label": label,
	"aria-labelledby": labelledBy,
	"aria-describedby": ownDescribedBy,
	"aria-invalid": invalid,
	className,
	children,
	...props
}: FileUploadProps) {
	const defaultValue = ownDefault ?? none;
	const input = useRef<HTMLInputElement>(null);
	const list = useRef<HTMLUListElement>(null);
	const removed = useRef(-1);
	const labels = { ...english, ...ownLabels };
	const pageLocale = usePageLocale();
	const locale = ownLocale ?? pageLocale;
	const [files, change, latest] = useControlled(
		controlled,
		defaultValue,
		onValueChange,
	);
	const [rejections, setRejections] = useState<FileRejection[]>([]);
	const [dragging, setDragging] = useState(false);
	const [news, setNews] = useState("");
	const { disabled, ...field } = useFieldControl({
		id: ownId,
		name: ownName,
		disabled: ownDisabled,
		"aria-describedby": ownDescribedBy,
		"aria-invalid": invalid,
	});

	const mirror = () => fillInput(input.current, latest.current);
	useLayoutEffect(() => fillInput(input.current, files), [files]);
	useRevalidation(input, files);
	useFormEvent("reset", input, (event) => {
		setRejections([]);
		setNews("");
		change(defaultValue, "reset", event);
		setTimeout(mirror);
	});
	useLayoutEffect(() => {
		const index = removed.current;
		if (index < 0) return;
		removed.current = -1;
		const buttons = list.current?.querySelectorAll("button") ?? [];
		const next = buttons[Math.min(index, buttons.length - 1)] ?? input.current;
		next?.focus();
	});

	const add = (added: File[], reason: UploadReason, event: Event) => {
		if (added.length === 0) return;
		const next = addFiles(files, added, { accept, maxFiles, maxSize });
		const fresh = next.files.filter((file) => !files.includes(file));
		setRejections(next.rejections);
		if (next.rejections.length > 0) onReject?.(next.rejections);
		if (fresh.length > 0 && change(next.files, reason, event))
			setNews(labels.added(fresh.map(({ name }) => name).join(", ")));
	};
	const remove = (index: number, event: Event) => {
		const next = files.filter((_, other) => other !== index);
		if (!change(next, "file-remove", event)) return;
		removed.current = index;
		setRejections([]);
		setNews(labels.removed(files[index]?.name ?? ""));
	};
	const explain = ({ file, reason }: FileRejection) => {
		const limit =
			reason === "size"
				? sizeText(maxSize ?? 0, locale)
				: new Intl.NumberFormat(locale).format(maxFiles ?? 0);
		return labels[reason](file.name, limit);
	};

	const zone = {
		onDragOver: (event: DragEvent) => {
			if (!event.dataTransfer.types.includes("Files")) return;
			event.preventDefault();
			event.dataTransfer.dropEffect = disabled ? "none" : "copy";
			setDragging(!disabled);
		},
		onDragLeave: ({ currentTarget, relatedTarget }: DragEvent) => {
			if (!currentTarget.contains(relatedTarget as Node | null))
				setDragging(false);
		},
		onDrop: (event: DragEvent) => {
			event.preventDefault();
			setDragging(false);
			if (!disabled)
				add(droppedFiles(event.dataTransfer), "file-drop", event.nativeEvent);
		},
	};
	const percent = new Intl.NumberFormat(locale, { style: "percent" });
	const rows = files.map((file) => {
		const { progress, error } = getFileState?.(file) ?? {};
		const running = !error && progress !== undefined && progress < 100;
		const done = !error && progress !== undefined && progress >= 100;
		const state =
			(running && percent.format(progress / 100)) || (done && labels.uploaded);
		return { file, progress, error, running, done, state };
	});
	return (
		<div {...props} className={cx("cv-upload", className)}>
			<label
				className="cv-upload-zone"
				data-dragging={dragging ? "" : undefined}
				{...zone}
			>
				<input
					{...field}
					ref={input}
					type="file"
					aria-label={label}
					aria-labelledby={labelledBy}
					accept={accept}
					multiple={maxFiles !== 1}
					form={form}
					disabled={disabled}
					required={required}
					onChange={({
						currentTarget,
						nativeEvent,
					}: ChangeEvent<HTMLInputElement>) => {
						const picked = [...(currentTarget.files ?? [])];
						mirror();
						add(picked, "file-pick", nativeEvent);
					}}
				/>
				<span className="cv-glyph cv-glyph--upload" aria-hidden="true" />
				<span>
					{children ??
						(maxFiles === 1
							? "Choose a file or drop it here"
							: "Choose files or drop them here")}
				</span>
			</label>
			{rejections.length > 0 && (
				<div className="cv-field-error" role="alert">
					{rejections.map((rejection) => (
						<div key={keyOf(rejection.file)}>{explain(rejection)}</div>
					))}
				</div>
			)}
			{rows.length > 0 && (
				<ul ref={list} className="cv-upload-files">
					{rows.map(({ file, progress, error, running, state }, index) => (
						<li key={keyOf(file)} className="cv-upload-file">
							<FilePreview file={file} />
							<span className="cv-upload-name" dir="auto">
								{file.name}
							</span>
							<span
								className="cv-upload-meta"
								data-invalid={error ? "" : undefined}
							>
								{error ??
									[sizeText(file.size, locale), state]
										.filter(Boolean)
										.join(" · ")}
							</span>
							{running && <Progress value={progress} aria-label={file.name} />}
							{!disabled && (
								<IconButton
									size="sm"
									aria-label={labels.remove(file.name)}
									onClick={({ nativeEvent }) => remove(index, nativeEvent)}
								>
									<span
										className="cv-glyph cv-glyph--close"
										aria-hidden="true"
									/>
								</IconButton>
							)}
						</li>
					))}
				</ul>
			)}
			<LiveRegion priority="polite">
				<div>{news}</div>
				{rows.map(({ file, error, done }) => (
					<div key={keyOf(file)}>
						{error && `${file.name}: ${error}`}
						{done && `${file.name}: ${labels.uploaded}`}
					</div>
				))}
			</LiveRegion>
		</div>
	);
}
