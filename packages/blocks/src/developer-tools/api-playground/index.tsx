"use client";

import { Button } from "@lunarlabs/canvas-ui/button";
import { CodeBlock } from "@lunarlabs/canvas-ui/code-block";
import { Field, FieldError, FieldLabel } from "@lunarlabs/canvas-ui/field";
import { Input } from "@lunarlabs/canvas-ui/input";
import { Textarea } from "@lunarlabs/canvas-ui/textarea";
import { useState } from "react";
import { type FeedProps, Operations } from "../../application/operations";
import { useTask } from "../../application/task";

export interface ApiRequest {
	method: string;
	path: string;
	body?: string;
}
interface ApiResponse {
	status: number;
	body: string;
}
const sample: ApiRequest = {
	method: "POST",
	path: "/v1/projects",
	body: '{\n  "name": "Atlas",\n  "visibility": "private"\n}',
};
export default function ApiPlayground({
	data = sample,
	onRequest,
	...feed
}: FeedProps & {
	data?: ApiRequest;
	onRequest?: (request: ApiRequest) => Promise<ApiResponse>;
}) {
	const [method, setMethod] = useState(data.method);
	const [body, setBody] = useState(data.body ?? "");
	const [response, setResponse] = useState<ApiResponse>();
	const task = useTask();
	return (
		<Operations
			{...feed}
			title="API playground"
			sample={data === sample && "Sample request"}
			empty="No endpoints available."
		>
			<form
				className="cb-api"
				data-density="comfortable"
				method="dialog"
				onInput={() => {
					setResponse(undefined);
					task.clear();
				}}
				onSubmit={(event) => {
					event.preventDefault();
					if (!onRequest || task.pending) return;
					const fields = new FormData(event.currentTarget);
					const request = {
						method,
						path: String(fields.get("path")),
						...(method !== "GET" && { body }),
					};
					setResponse(undefined);
					task.run(async () => {
						setResponse(await onRequest(request));
					}, "");
				}}
			>
				<div className="cb-api-line">
					<select
						className="cv-input"
						aria-label="HTTP method"
						value={method}
						onChange={(event) => setMethod(event.target.value)}
						disabled={task.pending}
					>
						{["GET", "POST", "PUT", "PATCH", "DELETE"].map((name) => (
							<option key={name}>{name}</option>
						))}
					</select>
					<Input
						aria-label="Request path"
						name="path"
						required
						defaultValue={data.path}
						autoComplete="off"
						spellCheck={false}
						readOnly={task.pending}
					/>
					<Button type="submit" disabled={!onRequest} loading={task.pending}>
						Send request
					</Button>
				</div>
				<div className="cb-api-panes">
					<section>
						<h2>Request</h2>
						{method !== "GET" ? (
							<Field name="body">
								<FieldLabel>Body</FieldLabel>
								<Textarea
									rows={8}
									spellCheck={false}
									value={body}
									onValueChange={setBody}
									readOnly={task.pending}
								/>
								<FieldError />
							</Field>
						) : (
							<p>GET has no request body.</p>
						)}
					</section>
					<section>
						<h2>Response</h2>
						<p role="status">
							{task.pending
								? "Waiting for response…"
								: response
									? `HTTP ${response.status}`
									: !onRequest
										? "No request handler connected."
										: !task.feedback
											? "No request sent."
											: ""}
						</p>
						{task.feedback}
						{response && (
							<CodeBlock
								filename="Response body"
								code={response.body}
								defaultWrap
							/>
						)}
					</section>
				</div>
			</form>
		</Operations>
	);
}
