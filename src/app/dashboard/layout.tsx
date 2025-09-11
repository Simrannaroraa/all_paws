
import { AuthGuard } from "@/components/auth-guard";
import { DashboardSidebar } from "@/components/layout/dashboard-sidebar";
import { Header } from "@/components/layout/header";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <Header />
      <DashboardSidebar>
        <div className="p-8 w-full flex justify-center">
            {children}
        </div>
      </DashboardSidebar>
    </AuthGuard>
  );
}
