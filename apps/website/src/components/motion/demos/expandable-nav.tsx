import { expandableNav } from "@lunarlabs/canvas-motion";
import { useMotion } from "@lunarlabs/canvas-motion/react";
import {
	NavigationMenu,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuPanel,
	NavigationMenuTrigger,
} from "@lunarlabs/canvas-ui";
import { useRef } from "react";
export default function Demo({ value: duration = 200 }) {
	const ref = useRef<HTMLDivElement>(null);
	useMotion(ref, (element) => expandableNav(element, { duration }));
	return (
		<div ref={ref}>
			<NavigationMenu aria-label="Design resources">
				<NavigationMenuItem>
					<NavigationMenuTrigger>Foundations</NavigationMenuTrigger>
					<NavigationMenuPanel>
						<ul>
							<li>
								<NavigationMenuLink
									href="/docs/tokens/#colours"
									description="Explore the Lagoon scale."
								>
									Colours
								</NavigationMenuLink>
							</li>
							<li>
								<NavigationMenuLink
									href="/docs/tokens/#typography"
									description="Compare type sizes and weights."
								>
									Typography
								</NavigationMenuLink>
							</li>
						</ul>
					</NavigationMenuPanel>
				</NavigationMenuItem>
				<NavigationMenuItem>
					<NavigationMenuLink href="/icons/">Icons</NavigationMenuLink>
				</NavigationMenuItem>
			</NavigationMenu>
		</div>
	);
}
