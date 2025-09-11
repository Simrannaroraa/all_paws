
"use client";

import {
  SidebarProvider,
  Sidebar,
  SidebarContent,
  SidebarTrigger,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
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
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

const menuItems = [
  { href: "/dashboard", label: "Dashboard", icon: <LayoutDashboard /> },
  { href: "/dashboard/translator", label: "Translator", icon: <Languages /> },
  { href: "/dashboard/health", label: "Health Scan", icon: <HeartPulse /> },
  { href: "/dashboard/matchmaker", label: "Matchmaker", icon: <Puzzle /> },
  { href: "/dashboard/community", label: "Community", icon: <MessageSquare /> },
  { href: "/dashboard/vet-finder", label: "Vet Finder", icon: <MapPin /> },
  { href: "/dashboard/reminders", label: "Reminders", icon: <CalendarCheck /> },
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
              {menuItems.map((item) => (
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
          </SidebarContent>
        </Sidebar>
        <main className="flex-1 transition-all duration-200 peer-data-[collapsible=icon]:pl-[3rem]">
            {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
