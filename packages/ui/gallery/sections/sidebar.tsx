import { useState } from "react";
import {
	Avatar,
	Inline,
	Sidebar,
	SidebarBody,
	SidebarFooter,
	SidebarGroup,
	SidebarHeader,
	SidebarItem,
	SidebarLabel,
	SidebarProvider,
	SidebarSection,
	SidebarTrigger,
	Text,
} from "../../src/index.js";

const icon = (name: string) => (
	<span className={`gallery-icon gallery-icon--${name}`} />
);

export function AppSidebar() {
	const [page, setPage] = useState("production");
	const to = (name: string) => ({
		href: "#sidebar",
		current: page === name,
		onClick: () => setPage(name),
	});
	return (
		<SidebarProvider>
			<div className="gallery-app">
				<Sidebar aria-label="Project">
					<SidebarHeader>
						<SidebarLabel>lagoon-web</SidebarLabel>
						<SidebarTrigger />
					</SidebarHeader>
					<SidebarBody>
						<SidebarGroup label="Build">
							<SidebarItem icon={icon("home")} {...to("overview")}>
								Overview
							</SidebarItem>
							<SidebarSection
								icon={icon("server")}
								label="Deployments"
								defaultOpen
							>
								<SidebarItem {...to("production")}>Production</SidebarItem>
								<SidebarItem {...to("preview")}>Preview</SidebarItem>
							</SidebarSection>
							<SidebarItem icon={icon("globe")} {...to("domains")}>
								Domains
							</SidebarItem>
						</SidebarGroup>
						<SidebarGroup label="Access">
							<SidebarSection icon={icon("key")} label="Secrets">
								<SidebarItem {...to("tokens")}>Tokens</SidebarItem>
								<SidebarItem {...to("variables")}>
									Environment variables
								</SidebarItem>
							</SidebarSection>
							<SidebarItem icon={icon("users")} {...to("members")}>
								Members
							</SidebarItem>
						</SidebarGroup>
					</SidebarBody>
					<SidebarFooter>
						<Avatar name="Mira Okafor" size="sm" />
						<SidebarLabel>Mira Okafor</SidebarLabel>
					</SidebarFooter>
				</Sidebar>
				<div>
					<Inline gap={2}>
						<SidebarTrigger aria-label="Project sidebar" />
						<Text size="sm">Showing {page}.</Text>
					</Inline>
				</div>
			</div>
		</SidebarProvider>
	);
}
