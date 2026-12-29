import {
	Avatar,
	HoverCard,
	HoverCardContent,
	HoverCardTrigger,
	Inline,
	Link,
	Stack,
	Text,
} from "../../src/index.js";

export function Mention() {
	return (
		<Inline gap={1}>
			<Text size="sm">Last deployed by</Text>
			<HoverCard>
				<HoverCardTrigger
					render={<Link className="cv-text--sm" href="#mira" />}
				>
					Mira Okafor
				</HoverCardTrigger>
				<HoverCardContent align="start">
					<Inline gap={3}>
						<Avatar name="Mira Okafor" />
						<Stack gap={0}>
							<Text size="sm" weight="semibold">
								Mira Okafor
							</Text>
							<Text size="sm" tone="secondary">
								Owner of lagoon-web
							</Text>
							<Link href="#deployments">14 deployments this week</Link>
						</Stack>
					</Inline>
				</HoverCardContent>
			</HoverCard>
			<Text size="sm">an hour ago.</Text>
		</Inline>
	);
}
