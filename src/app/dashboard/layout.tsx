import { AuthGuard } from "@/components/auth-guard";
import { DashboardSidebar } from "@/components/layout/dashboard-sidebar";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Dashboard | All Paws",
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <DashboardSidebar>
        <div className="p-8">
            {children}
        </div>
      </DashboardSidebar>
    </AuthGuard>
  );
}
