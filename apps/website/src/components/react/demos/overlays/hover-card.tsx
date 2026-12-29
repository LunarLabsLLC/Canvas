import {
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
	Link,
	Text,
} from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<div>
			Edited by{" "}
			<HoverCard>
				<HoverCardTrigger render={<Link href="#preview" />}>
					Mira Okafor
				</HoverCardTrigger>
				<HoverCardContent>
					<Text weight="semibold">Mira Okafor</Text>
					<Text tone="secondary">Owner of the marketing site</Text>
				</HoverCardContent>
			</HoverCard>
		</div>
	);
}
