import { Timeline } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Timeline
			aria-label="Deployments"
			items={[
				{
					id: "live",
					time: "2026-12-29T09:42:00Z",
					title: "edge-router went live",
					description: "Took 48 seconds to roll out.",
					status: "success",
				},
				{
					id: "timeout",
					time: "2026-12-29T09:12:00Z",
					title: "Request timeout changed to 10 seconds",
				},
				{
					id: "failed",
					time: "2026-12-28T17:05:00Z",
					title: "search-index failed its readiness check",
					description: "The previous version kept serving traffic.",
					status: "error",
				},
			]}
		/>
	);
}
