import { AuthGuard } from "@/components/auth-guard";
import { DashboardSidebar } from "@/components/layout/dashboard-sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <div className="min-h-screen w-full flex">
         <DashboardSidebar>
            <div className="p-4 sm:p-6 lg:p-8 w-full">
             {children}
            </div>
         </DashboardSidebar>
      </div>
    </AuthGuard>
  );
}
