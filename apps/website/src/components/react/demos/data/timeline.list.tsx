import { Timeline } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Timeline
			aria-label="Incident 214"
			groupByDay={false}
			timeFormat={{ dateStyle: "short", timeStyle: "short" }}
			timeZone="UTC"
			items={[
				{
					id: "opened",
					time: "2026-12-28T22:47:00Z",
					title: "Mei opened the incident",
				},
				{
					id: "resolved",
					time: "2026-12-29T09:50:00Z",
					title: "Jonas closed it",
					status: "success",
				},
			]}
		/>
	);
}
