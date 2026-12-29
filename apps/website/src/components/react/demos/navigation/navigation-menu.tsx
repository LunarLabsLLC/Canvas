import {
	NavigationMenu,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuPanel,
	NavigationMenuTrigger,
} from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<NavigationMenu aria-label="Example">
			<NavigationMenuItem>
				<NavigationMenuTrigger>Product</NavigationMenuTrigger>
				<NavigationMenuPanel>
					<ul>
						<li>
							<NavigationMenuLink
								href="#preview"
								description="Write and publish together."
							>
								Pages
							</NavigationMenuLink>
						</li>
						<li>
							<NavigationMenuLink
								href="#preview"
								description="See what people read."
							>
								Insights
							</NavigationMenuLink>
						</li>
					</ul>
				</NavigationMenuPanel>
			</NavigationMenuItem>
			<NavigationMenuItem>
				<NavigationMenuLink href="#preview" current>
					Pricing
				</NavigationMenuLink>
			</NavigationMenuItem>
		</NavigationMenu>
	);
}
