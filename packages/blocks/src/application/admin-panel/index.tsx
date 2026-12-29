"use client";

import { Button } from "@lunarlabs/canvas-ui/button";
import {
	DataGrid,
	type DataGridSelection,
} from "@lunarlabs/canvas-ui/data-grid";
import { SearchInput } from "@lunarlabs/canvas-ui/search-input";
import { useState } from "react";
import { Confirm } from "../confirm";
import { type FeedProps, Operations, useNarrow } from "../operations";
import { TextField } from "../settings";
import { type Editable, useTask } from "../task";

interface Project {
	id: string;
	name: string;
	owner: string;
	team: string;
	archived: boolean;
}
const sample: Project[] = [
	{
		id: "press",
		name: "Press room",
		owner: "Mara Hunt",
		team: "Editorial",
		archived: false,
	},
	{
		id: "atlas",
		name: "Atlas",
		owner: "Ellis Lake",
		team: "Platform",
		archived: false,
	},
	{
		id: "summer",
		name: "Summer journal",
		owner: "Robin Chen",
		team: "Editorial",
		archived: false,
	},
	{
		id: "docs",
		name: "Field guide",
		owner: "Dev Patel",
		team: "Support",
		archived: false,
	},
	{
		id: "store",
		name: "Print shop",
		owner: "Mara Hunt",
		team: "Sales",
		archived: false,
	},
	{
		id: "old",
		name: "Spring journal",
		owner: "Robin Chen",
		team: "Editorial",
		archived: true,
	},
];

export default function AdminPanel({
	data = sample,
	onSave,
	...feed
}: FeedProps & Editable<Project[]>) {
	const [projects, setProjects] = useState(data);
	const [query, setQuery] = useState("");
	const [archived, setArchived] = useState(false);
	const [selection, select] = useState<DataGridSelection>(new Set());
	const small = useNarrow();
	const task = useTask();
	const rows = projects.filter(
		(row) =>
			row.archived === archived &&
			[row.name, row.owner, row.team].some((value) =>
				value.toLowerCase().includes(query.trim().toLowerCase()),
			),
	);
	const chosen = rows.filter((row) => selection.has(row.id));
	const current = chosen.length === 1 ? chosen[0] : undefined;
	function save(changes: Project[], message: string) {
		task.run(async () => {
			await onSave?.(changes);
			const updated = new Map(changes.map((project) => [project.id, project]));
			setProjects(projects.map((row) => updated.get(row.id) ?? row));
			select(new Set());
		}, message);
	}
	const changeStatus = () =>
		save(
			chosen.map((row) => ({ ...row, archived: !archived })),
			archived ? "Projects restored." : "Projects archived.",
		);
	return (
		<Operations
			{...feed}
			title="Project administration"
			sample={data === sample && "Sample projects"}
			empty="No projects available."
		>
			<div className="cb-ops-row cb-project-filter" data-density="comfortable">
				<SearchInput
					aria-label="Filter projects"
					placeholder="Find a project, owner or team…"
					value={query}
					onValueChange={(value) => {
						setQuery(value);
						select(new Set());
					}}
				/>
				<select
					className="cv-input"
					aria-label="Project status"
					value={archived ? "Archived" : "Active"}
					onChange={(event) => {
						setArchived(event.target.value === "Archived");
						select(new Set());
					}}
				>
					<option>Active</option>
					<option>Archived</option>
				</select>
			</div>
			<DataGrid
				aria-label="Projects"
				rows={rows}
				getRowId={(row) => row.id}
				selectable
				selection={selection}
				onSelectionChange={select}
				data-density="comfortable"
				empty="No matching projects."
				columns={[
					{ id: "name", header: "Project" },
					{ id: "owner", header: "Owner", width: small ? 136 : 240 },
					...(small ? [] : [{ id: "team", header: "Team", width: 192 }]),
				]}
			/>
			<div className="cb-ops-row">
				<span role="status">
					{selection.size} of {rows.length} selected
				</span>
				{archived ? (
					<Button
						disabled={!selection.size}
						loading={task.pending}
						onClick={changeStatus}
					>
						Restore
					</Button>
				) : (
					<Confirm
						action="Archive"
						subject={`${selection.size} selected`}
						description="Archived projects leave the active list. You can restore them later."
						disabled={!selection.size || task.pending}
						onConfirm={changeStatus}
					/>
				)}
			</div>
			{task.feedback}
			{current && (
				<form
					key={current.id}
					className="cb-project-edit"
					method="post"
					onSubmit={(event) => {
						event.preventDefault();
						const values = new FormData(event.currentTarget);
						save(
							[
								{
									...current,
									name: String(values.get("name")).trim(),
									team: String(values.get("team")).trim(),
								},
							],
							"Project saved.",
						);
					}}
				>
					<TextField
						name="name"
						label="Project name"
						pattern=".*\S.*"
						defaultValue={current.name}
					/>
					<TextField
						name="team"
						label="Team"
						pattern=".*\S.*"
						defaultValue={current.team}
					/>
					<Button type="submit" loading={task.pending}>
						Save project
					</Button>
				</form>
			)}
		</Operations>
	);
}
