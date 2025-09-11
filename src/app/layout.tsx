import type {Metadata} from 'next';
import './globals.css';
import {Poppins} from 'next/font/google';
import {cn} from '@/lib/utils';
import {AuthProvider} from '@/contexts/auth-context';
import {Toaster} from '@/components/ui/toaster';
import {Header} from '@/components/layout/header';
import {Footer} from '@/components/layout/footer';
import { ChatWidget } from '@/components/chat-widget';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins',
});

export const metadata: Metadata = {
  title: 'All Paws',
  description: 'A modern, full-featured pet-care web app',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={cn('font-body antialiased', poppins.variable)}>
        <AuthProvider>
          <Header />
          <main className="min-h-screen">{children}</main>
          <Footer />
          <Toaster />
          <ChatWidget />
        </AuthProvider>
      </body>
    </html>
  );
}
