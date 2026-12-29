import { Pagination } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Pagination
			aria-label="Search results"
			total={48}
			pageSize={12}
			getHref={(page) => `#page-${page}`}
		/>
	);
}
