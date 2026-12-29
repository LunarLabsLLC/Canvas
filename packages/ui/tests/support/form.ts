export const submitted = (form: HTMLFormElement) =>
	Object.fromEntries(
		[...new Set(new FormData(form).keys())].map((name) => {
			const values = new FormData(form).getAll(name);
			return [name, values.length > 1 ? values : values[0]];
		}),
	);

export const formOf = (element: Element) =>
	element.closest("form") as HTMLFormElement;
