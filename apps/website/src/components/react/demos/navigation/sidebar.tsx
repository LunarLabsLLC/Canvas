import { Home, Settings, Users } from "@lunarlabs/canvas-icons/react";
import {
	Sidebar,
	SidebarBody,
	SidebarGroup,
	SidebarHeader,
	SidebarItem,
	SidebarLabel,
	SidebarProvider,
	SidebarSection,
	SidebarTrigger,
} from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<SidebarProvider>
			<Sidebar aria-label="Workspace">
				<SidebarHeader>
					<SidebarLabel>Field notes</SidebarLabel>
				</SidebarHeader>
				<SidebarBody>
					<SidebarGroup label="Workspace">
						<SidebarItem href="#preview" icon={<Home />} current>
							Home
						</SidebarItem>
						<SidebarItem href="#preview" icon={<Users />}>
							Members
						</SidebarItem>
						<SidebarSection icon={<Settings />} label="Settings">
							<SidebarItem href="#preview">General</SidebarItem>
							<SidebarItem href="#preview">Billing</SidebarItem>
						</SidebarSection>
					</SidebarGroup>
				</SidebarBody>
			</Sidebar>
			<SidebarTrigger />
		</SidebarProvider>
	);
}
