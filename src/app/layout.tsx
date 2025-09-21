
"use client"

import './globals.css';
import 'leaflet/dist/leaflet.css';
import {Poppins} from 'next/font/google';
import {cn} from '@/lib/utils';
import {AuthProvider} from '@/contexts/auth-context';
import {Toaster} from '@/components/ui/toaster';
import {Footer} from '@/components/layout/footer';
import {ChatWidget} from '@/components/chat-widget';
import { usePathname } from 'next/navigation';
import { Header } from '@/components/layout/header';
import { ReminderProvider } from '@/contexts/reminder-context';
import { SavedPetsProvider } from '@/contexts/saved-pets-context';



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


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const isDashboardRoute = pathname.startsWith('/dashboard');

  return (
    <html lang="en" suppressHydrationWarning>
       <head>
        <title>All Paws</title>
        <meta name="description" content="A modern, full-featured pet-care web app" />
      </head>
      <body className={cn('font-body antialiased', poppins.variable)}>
        <AuthProvider>
          <ReminderProvider>
            <SavedPetsProvider>
              {!isDashboardRoute && <Header />}
              <main className="min-h-screen">
                  {isDashboardRoute ? (
                      children
                  ) : (
                      <div className="container mx-auto px-4 md:px-6 py-12">
                          {children}
                      </div>
                  )}
              </main>
              {!isDashboardRoute && <Footer />}
              <Toaster />
              <ChatWidget />
            </SavedPetsProvider>
          </ReminderProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
