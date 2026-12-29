import {
	NavigationMenu,
	NavigationMenuItem,
	NavigationMenuLink,
	NavigationMenuPanel,
	NavigationMenuTrigger,
} from "../../src/index.js";

export function SiteNavigation() {
	return (
		<NavigationMenu>
			<NavigationMenuItem value="platform">
				<NavigationMenuTrigger>Platform</NavigationMenuTrigger>
				<NavigationMenuPanel>
					<ul>
						<li>
							<NavigationMenuLink
								href="#deployments"
								description="Build and ship from every push."
							>
								Deployments
							</NavigationMenuLink>
						</li>
						<li>
							<NavigationMenuLink
								href="#regions"
								description="Run close to the people you serve."
							>
								Regions
							</NavigationMenuLink>
						</li>
					</ul>
					<ul>
						<li>
							<NavigationMenuLink
								href="#logs"
								description="Search the last 30 days."
							>
								Logs
							</NavigationMenuLink>
						</li>
						<li>
							<NavigationMenuLink
								href="#secrets"
								description="Encrypted, and scoped to one environment."
							>
								Secrets
							</NavigationMenuLink>
						</li>
					</ul>
				</NavigationMenuPanel>
			</NavigationMenuItem>
			<NavigationMenuItem value="developers">
				<NavigationMenuTrigger>Developers</NavigationMenuTrigger>
				<NavigationMenuPanel>
					<ul>
						<li>
							<NavigationMenuLink href="#guides">Guides</NavigationMenuLink>
						</li>
						<li>
							<NavigationMenuLink href="#api" current>
								API reference
							</NavigationMenuLink>
						</li>
						<li>
							<NavigationMenuLink href="#cli">Command line</NavigationMenuLink>
						</li>
					</ul>
				</NavigationMenuPanel>
			</NavigationMenuItem>
			<NavigationMenuItem>
				<NavigationMenuLink href="#pricing">Pricing</NavigationMenuLink>
			</NavigationMenuItem>
			<NavigationMenuItem>
				<NavigationMenuLink href="#status">Status</NavigationMenuLink>
			</NavigationMenuItem>
		</NavigationMenu>
	);
}
