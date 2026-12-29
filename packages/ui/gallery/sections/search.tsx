import {
	Combobox,
	type ComboboxLoader,
	Field,
	FieldDescription,
	FieldError,
	FieldLabel,
	Grid,
	MultiSelect,
	TagsInput,
} from "../../src/index.js";

const regions = [
	{
		type: "group" as const,
		label: "Europe",
		items: [
			{ value: "fra", label: "Frankfurt" },
			{ value: "hel", label: "Helsinki" },
			{ value: "lon", label: "London" },
		],
	},
	{
		type: "group" as const,
		label: "Americas",
		items: [
			{ value: "iad", label: "Washington, D.C." },
			{ value: "gru", label: "São Paulo", disabled: true },
			{ value: "yul", label: "Montréal" },
		],
	},
];

const members = [
	"Ada Moreau",
	"Ana Lucía Prieto",
	"Jonas Weber",
	"Mika Sato",
	"Noor Haddad",
	"Priya Raman",
];

const findMembers: ComboboxLoader = async (query) => {
	await new Promise((resolve) => setTimeout(resolve, 600));
	return members.filter((name) =>
		name.toLowerCase().includes(query.toLowerCase()),
	);
};

export const Search = () => (
	<Grid columns={2} gap={6}>
		<Field>
			<FieldLabel>Primary region</FieldLabel>
			<Combobox items={regions} defaultValue="fra" />
		</Field>
		<Field>
			<FieldLabel>Reviewer</FieldLabel>
			<Combobox items={findMembers} placeholder="Search members" />
			<FieldDescription>Loads from a server as you type.</FieldDescription>
		</Field>
		<Field>
			<FieldLabel>Branch</FieldLabel>
			<Combobox
				allowCustomValue
				items={["main", "staging", "release/2.4"]}
				placeholder="main"
			/>
			<FieldDescription>Pick one or type any name.</FieldDescription>
		</Field>
		<Field>
			<FieldLabel>Replicas</FieldLabel>
			<MultiSelect items={regions} defaultValue={["hel", "iad", "yul"]} />
		</Field>
		<Field>
			<FieldLabel>Allowed hosts</FieldLabel>
			<TagsInput
				defaultValue={["app.lagoon.dev", "api.lagoon.dev"]}
				placeholder="host.example.com"
				validate={(host) =>
					host.includes(".") ? undefined : `${host} needs a domain ending`
				}
			/>
			<FieldError />
			<FieldDescription>
				Paste a list, or separate names with commas.
			</FieldDescription>
		</Field>
		<Field disabled>
			<FieldLabel>Inherited labels</FieldLabel>
			<TagsInput value={["production", "eu"]} />
		</Field>
		<Field disabled>
			<FieldLabel>Backup region</FieldLabel>
			<Combobox items={regions} defaultValue="lon" />
		</Field>
	</Grid>
);
