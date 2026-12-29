import { Breadcrumb, Breadcrumbs } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Breadcrumbs>
			<Breadcrumb href="/">Canvas</Breadcrumb>
			<Breadcrumb href="/docs/">Docs</Breadcrumb>
			<Breadcrumb current>Breadcrumbs</Breadcrumb>
		</Breadcrumbs>
	);
}
