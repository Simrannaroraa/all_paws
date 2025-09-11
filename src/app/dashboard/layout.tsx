import { AuthGuard } from "@/components/auth-guard";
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
      <div className="w-full">
        {children}
      </div>
    </AuthGuard>
  );
}
