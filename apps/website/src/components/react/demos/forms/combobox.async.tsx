import { Combobox } from "@lunarlabs/canvas-ui";

const people = ["Ada Byron", "Alan Turing", "Grace Hopper", "Radia Perlman"];

const search = async (query: string) => {
	await new Promise((resolve) => setTimeout(resolve, 600));
	return people.filter((name) =>
		name.toLowerCase().includes(query.toLowerCase()),
	);
};

export default function Demo() {
	return (
		<Combobox
			aria-label="Reviewer"
			items={search}
			placeholder="Search people"
			emptyText="Nobody found"
		/>
	);
}
