"use client";

import { Table } from "@lunarlabs/canvas-ui/table";
import { useState } from "react";
import { Confirm } from "../confirm";
import { type FeedProps, Operations } from "../operations";
import { SettingsForm, TextField } from "../settings";
import { type Editable, useTask } from "../task";

const sample = {
	plan: "Studio",
	renewal: "1 July 2026",
	price: "$24 / month",
	renews: true,
	email: "accounts@example.com",
	invoices: [
		{ number: "INV-006", date: "1 Jun 2026", amount: "$24.00", status: "Paid" },
		{ number: "INV-005", date: "1 May 2026", amount: "$24.00", status: "Paid" },
		{ number: "INV-004", date: "1 Apr 2026", amount: "$24.00", status: "Paid" },
	],
};
type Change = { email: string } | { renews: false };
export default function Billing({
	data = sample,
	onSave,
	...feed
}: FeedProps & Editable<typeof sample, Change>) {
	const [renews, setRenews] = useState(data.renews);
	const task = useTask();
	return (
		<Operations
			{...feed}
			title="Billing"
			sample={data === sample && "Sample subscription"}
			empty="No billing profile found."
		>
			<div className="cb-subscription">
				<section>
					<div className="cb-ops-row">
						<h2>{data.plan}</h2>
						<strong>{data.price}</strong>
					</div>
					<div className="cb-ops-row">
						<p>
							{renews ? "Renews" : "Ends"} {data.renewal}
						</p>
						{renews && (
							<Confirm
								action="Stop renewal"
								subject={`for ${data.plan}`}
								description={`Access ends on ${data.renewal}.`}
								disabled={task.pending}
								onConfirm={() =>
									task.run(async () => {
										await onSave?.({ renews: false });
										setRenews(false);
									}, "Renewal stopped.")
								}
							/>
						)}
					</div>
					{task.feedback}
					<SettingsForm
						onSave={async (values) =>
							onSave?.({ email: String(values.get("email")) })
						}
						submit="Save address"
						success="Receipt address saved."
					>
						<TextField
							label="Send receipts to"
							name="email"
							type="email"
							autoComplete="billing email"
							defaultValue={data.email}
						/>
					</SettingsForm>
				</section>
				<section>
					<div className="cb-ops-row">
						<h2>Invoices</h2>
					</div>
					<Table
						aria-label="Invoices"
						rows={data.invoices}
						getRowId={(row) => row.number}
						empty="No invoices yet."
						columns={[
							{ id: "number", header: "Invoice" },
							{ id: "date", header: "Issued" },
							{ id: "status", header: "Status" },
							{ id: "amount", header: "Amount", align: "end" },
						]}
					/>
				</section>
			</div>
		</Operations>
	);
}
