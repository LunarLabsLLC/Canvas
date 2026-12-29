import { Pagination } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Pagination total={48} pageSize={12} getHref={(page) => `#page-${page}`} />
	);
}
