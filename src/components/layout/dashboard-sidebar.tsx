"use client";

import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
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
  LogOut,
  MapPin,
  MessageSquare,
  Puzzle,
  User as UserIcon,
  History,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { useAuth } from "@/hooks/use-auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Button } from "../ui/button";

const menuItems = [
  { href: "/dashboard", label: "Dashboard", icon: <LayoutDashboard /> },
  { href: "/dashboard/translator", label: "Translator", icon: <Languages /> },
  { href: "/dashboard/health", label: "Health Scan", icon: <HeartPulse /> },
  { href: "/dashboard/matchmaker", label: "Matchmaker", icon: <Puzzle /> },
  { href: "/dashboard/community", label: "Community", icon: <MessageSquare /> },
  { href: "/dashboard/vet-finder", label: "Vet Finder", icon: <MapPin /> },
  { href: "/dashboard/history", label: "History", icon: <History /> },
  { href: "/dashboard/profile", label: "Profile", icon: <UserIcon /> },
];

export function DashboardSidebar({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const avatarImage = PlaceHolderImages.find((p) => p.id === "avatar-1");
  const router = useRouter();

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center justify-between">
            <Logo />
            <SidebarTrigger />
          </div>
        </SidebarHeader>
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
        <SidebarFooter>
          <div className="w-full flex flex-col gap-2">
            {user && (
              <div className="flex items-center gap-2 p-2 rounded-lg bg-secondary">
                <Avatar className="h-9 w-9">
                  {avatarImage && <AvatarImage src={avatarImage.imageUrl} />}
                  <AvatarFallback>
                    {user.name.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 overflow-hidden">
                  <p className="text-sm font-medium truncate">{user.name}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {user.email}
                  </p>
                </div>
              </div>
            )}
            <Button variant="ghost" className="justify-start gap-2" onClick={signOut}>
                <LogOut className="w-4 h-4"/>
                <span>Logout</span>
            </Button>
          </div>
        </SidebarFooter>
      </Sidebar>
      <main className="flex-1 ml-0 md:ml-[16rem] transition-all duration-200 peer-data-[collapsible=offcanvas]:ml-0 peer-data-[collapsible=icon]:ml-[3rem]">
          {children}
      </main>
    </SidebarProvider>
  );
}
