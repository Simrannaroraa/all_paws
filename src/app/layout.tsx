"use client"

import type {Metadata} from 'next';
import './globals.css';
import {Poppins} from 'next/font/google';
import {cn} from '@/lib/utils';
import {AuthProvider} from '@/contexts/auth-context';
import {Toaster} from '@/components/ui/toaster';
import {Header} from '@/components/layout/header';
import {Footer} from '@/components/layout/footer';
import { ChatWidget } from '@/components/chat-widget';
import { usePathname } from 'next/navigation';
import { DashboardSidebar } from '@/components/layout/dashboard-sidebar';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins',
});

// Metadata can't be in a client component, so we export it from the RootLayout.
// export const metadata: Metadata = {
//   title: 'All Paws',
//   description: 'A modern, full-featured pet-care web app',
// };

function AppContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isDashboard = pathname.startsWith('/dashboard');

  if (isDashboard) {
    return (
       <DashboardSidebar>
            <div className="p-4 sm:p-6 lg:p-8 w-full">
             {children}
            </div>
       </DashboardSidebar>
    );
  }

  return (
    <>
      <Header />
      <main className="min-h-screen">{children}</main>
      <Footer />
    </>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
       <head>
        <title>All Paws</title>
        <meta name="description" content="A modern, full-featured pet-care web app" />
      </head>
      <body className={cn('font-body antialiased', poppins.variable)}>
        <AuthProvider>
          <AppContent>{children}</AppContent>
          <Toaster />
          <ChatWidget />
        </AuthProvider>
      </body>
    </html>
  );
}
