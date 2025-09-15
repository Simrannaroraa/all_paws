
"use client";

import {
  SidebarProvider,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import { usePathname, useRouter } from "next/navigation";
import {
  HeartPulse,
  Languages,
  LayoutDashboard,
  MapPin,
  MessageSquare,
  Puzzle,
  User as UserIcon,
  History,
  CalendarCheck,
  Bookmark,
} from "lucide-react";

const mainMenuItems = [
  { href: "/dashboard", label: "Dashboard", icon: <LayoutDashboard /> },
  { href: "/dashboard/translator", label: "Translator", icon: <Languages /> },
  { href: "/dashboard/health", label: "Health Scan", icon: <HeartPulse /> },
  { href: "/dashboard/matchmaker", label: "Matchmaker", icon: <Puzzle /> },
  { href: "/dashboard/vet-finder", label: "Vet Finder", icon: <MapPin /> },
  { href: "/dashboard/reminders", label: "Reminders", icon: <CalendarCheck /> },
];

const communityMenuItem = { href: "/dashboard/community", label: "Community", icon: <MessageSquare /> };

const userMenuItems = [
    { href: "/dashboard/saved-pets", label: "Saved Pets", icon: <Bookmark /> },
    { href: "/dashboard/history", label: "History", icon: <History /> },
    { href: "/dashboard/profile", label: "Profile", icon: <UserIcon /> },
];


export function DashboardSidebar({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <SidebarProvider>
      <div className="relative flex min-h-screen">
        <Sidebar collapsible="icon" className="pt-20">
          <SidebarContent>
            <SidebarMenu>
              {mainMenuItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    onClick={() => router.push(item.href)}
                    isActive={pathname === item.href}
                    tooltip={item.label}
                    className="justify-start"
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>

             <SidebarGroup>
                <SidebarGroupLabel className="text-xs text-muted-foreground pl-2">Explore</SidebarGroupLabel>
                 <SidebarMenu>
                     <SidebarMenuItem key={communityMenuItem.href}>
                        <SidebarMenuButton
                            onClick={() => router.push(communityMenuItem.href)}
                            isActive={pathname === communityMenuItem.href}
                            tooltip={communityMenuItem.label}
                            className="justify-start"
                        >
                            {communityMenuItem.icon}
                            <span>{communityMenuItem.label}</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarGroup>

          </SidebarContent>
           <SidebarFooter>
              <SidebarSeparator />
              <SidebarMenu>
                 {userMenuItems.map((item) => (
                    <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                        onClick={() => router.push(item.href)}
                        isActive={pathname === item.href}
                        tooltip={item.label}
                        className="justify-start"
                    >
                        {item.icon}
                        <span>{item.label}</span>
                    </SidebarMenuButton>
                    </SidebarMenuItem>
                ))}
              </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
        <main className="flex-1 transition-all duration-200 peer-data-[collapsible=icon]:pl-[3rem]">
            {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
