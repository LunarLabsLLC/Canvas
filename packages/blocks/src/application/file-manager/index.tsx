"use client";

import { Button } from "@lunarlabs/canvas-ui/button";
import { Checkbox } from "@lunarlabs/canvas-ui/checkbox";
import {
	DataGrid,
	type DataGridSelection,
} from "@lunarlabs/canvas-ui/data-grid";
import { FileUpload } from "@lunarlabs/canvas-ui/file-upload";
import { Pagination } from "@lunarlabs/canvas-ui/pagination";
import { type TreeItem, TreeView } from "@lunarlabs/canvas-ui/tree-view";
import { useState } from "react";
import { Confirm } from "../confirm";
import { type FeedProps, Operations, useNarrow } from "../operations";
import { TextField } from "../settings";
import { type Editable, useTask } from "../task";

interface Entry {
	id: string;
	folder: string;
	name: string;
	size: string;
}
interface Directory {
	folders: TreeItem[];
	files: Entry[];
}
type Change =
	| { action: "upload"; entries: Entry[]; files: File[] }
	| { action: "rename"; entry: Entry }
	| { action: "delete"; ids: string[] };
const sample: Directory = {
	folders: [
		{
			id: "studio",
			label: "Studio",
			children: [
				{ id: "identity", label: "Identity" },
				{ id: "print", label: "Print" },
			],
		},
		{ id: "archive", label: "Archive" },
	],
	files: [
		{ id: "a", folder: "studio", name: "Studio guide.pdf", size: "4.8 MB" },
		{ id: "b", folder: "studio", name: "Press notes.md", size: "32 KB" },
		{ id: "c", folder: "studio", name: "Contributors.csv", size: "16 KB" },
		{ id: "d", folder: "studio", name: "Launch brief.pdf", size: "2.1 MB" },
		{ id: "e", folder: "studio", name: "Cover.webp", size: "640 KB" },
		{ id: "f", folder: "identity", name: "Wordmark.svg", size: "12 KB" },
		{ id: "g", folder: "print", name: "Proof.pdf", size: "8.6 MB" },
	],
};
const pageSize = 12;

export default function FileManager({
	data = sample,
	onSave,
	...feed
}: FeedProps & Editable<Directory, Change>) {
	const [files, setFiles] = useState(data.files);
	const [folder, changeFolder] = useState(data.folders[0]?.id);
	const [grid, setGrid] = useState(false);
	const [selection, select] = useState<DataGridSelection>(new Set());
	const [page, setPage] = useState(1);
	const [upload, setUpload] = useState<File[]>([]);
	const task = useTask();
	const small = useNarrow();
	const rows = files.filter((file) => file.folder === folder);
	const current =
		selection.size === 1
			? rows.find((file) => selection.has(file.id))
			: undefined;
	const start =
		(Math.min(page, Math.max(1, Math.ceil(rows.length / pageSize))) - 1) *
		pageSize;
	function save(change: Change, next: Entry[], message: string) {
		task.run(async () => {
			await onSave?.(change);
			setFiles(next);
			select(new Set());
			if (change.action === "upload") setUpload([]);
		}, message);
	}
	return (
		<Operations
			{...feed}
			title="File manager"
			sample={data === sample && "Sample files"}
			state={feed.state ?? (!folder ? "empty" : undefined)}
			empty="No folders available."
		>
			<div className="cb-files" data-density="comfortable">
				<div>
					<h2>Folders</h2>
					<TreeView
						aria-label="Folders"
						items={data.folders}
						defaultExpanded={new Set(folder ? [folder] : [])}
						selection={new Set(folder ? [folder] : [])}
						onSelectionChange={(ids) => {
							const [next] = ids;
							if (next && !task.pending) {
								changeFolder(next);
								select(new Set());
								setPage(1);
								setUpload([]);
								task.clear();
							}
						}}
					/>
				</div>
				<div>
					<div className="cb-ops-row">
						<div className="cb-actions">
							{["List", "Grid"].map((view) => (
								<Button
									key={view}
									variant="ghost"
									aria-pressed={grid === (view === "Grid")}
									onClick={() => setGrid(view === "Grid")}
								>
									{view}
								</Button>
							))}
						</div>
						<div className="cb-actions">
							<span role="status">{selection.size} selected</span>
							<Confirm
								action="Delete"
								subject={current?.name ?? `${selection.size} files`}
								description="These files will be permanently removed."
								disabled={task.pending || !selection.size}
								onConfirm={() =>
									save(
										{ action: "delete", ids: [...selection] },
										files.filter((file) => !selection.has(file.id)),
										"Files deleted.",
									)
								}
							/>
						</div>
					</div>
					{!grid ? (
						<DataGrid
							aria-label="Files"
							rows={rows}
							getRowId={(file) => file.id}
							empty="No files in this folder."
							selectable
							selection={selection}
							onSelectionChange={select}
							columns={[
								{ id: "name", header: "File" },
								{
									id: "size",
									header: "Size",
									align: "end",
									width: small ? 96 : 144,
									sortable: false,
								},
							]}
						/>
					) : rows.length ? (
						<>
							<ul className="cb-file-grid">
								{rows.slice(start, start + pageSize).map((file) => (
									<li key={file.id}>
										<Checkbox
											checked={selection.has(file.id)}
											onCheckedChange={(checked) => {
												const next = new Set(selection);
												if (checked) next.add(file.id);
												else next.delete(file.id);
												select(next);
											}}
										>
											<strong>{file.name}</strong>
											<span>{file.size}</span>
										</Checkbox>
									</li>
								))}
							</ul>
							{rows.length > pageSize && (
								<Pagination
									pageSize={pageSize}
									total={rows.length}
									page={page}
									onPageChange={setPage}
									siblings={0}
								/>
							)}
						</>
					) : (
						<p>No files in this folder.</p>
					)}
					{current && (
						<form
							key={current.id}
							className="cb-rename"
							method="post"
							onSubmit={(event) => {
								event.preventDefault();
								const name = String(
									new FormData(event.currentTarget).get("name"),
								).trim();
								const entry = { ...current, name };
								save(
									{ action: "rename", entry },
									files.map((file) => (file.id === entry.id ? entry : file)),
									"File renamed.",
								);
							}}
						>
							<TextField
								name="name"
								label="File name"
								defaultValue={current.name}
								pattern=".*\S.*"
							/>
							<Button type="submit" loading={task.pending}>
								Rename
							</Button>
						</form>
					)}
					{task.feedback}
					<FileUpload
						aria-label="Choose files"
						value={upload}
						onValueChange={setUpload}
						disabled={task.pending}
					/>
					{upload.length > 0 && (
						<Button
							loading={task.pending}
							onClick={() => {
								if (!folder) return;
								const entries = upload.map((file) => ({
									id: crypto.randomUUID(),
									folder,
									name: file.name,
									size: `${file.size} B`,
								}));
								save(
									{ action: "upload", entries, files: upload },
									[...entries, ...files],
									"Upload complete.",
								);
								setPage(1);
							}}
						>
							Upload
						</Button>
					)}
				</div>
			</div>
		</Operations>
	);
}
