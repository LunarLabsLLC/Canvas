import type { ReactNode } from "react";
import { Heading } from "../src/index.js";

export const Section = ({
	name,
	children,
}: {
	name: string;
	children: ReactNode;
}) => (
	<section
		className="gallery-section"
		id={name.toLowerCase().replaceAll(" ", "-")}
	>
		<Heading level={2} size="base">
			{name}
		</Heading>
		<div>{children}</div>
	</section>
);
