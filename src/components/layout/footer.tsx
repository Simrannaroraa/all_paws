"use client";

import { Logo } from "@/components/logo";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function Footer() {
    const pathname = usePathname();

    // Hide footer on dashboard pages
    if (pathname.startsWith('/dashboard')) {
      return null;
    }

    return (
        <footer className="w-full bg-white border-t">
            <div className="container grid items-center gap-8 px-4 py-12 md:grid-cols-2 md:px-6 lg:grid-cols-4">
                <div className="flex flex-col gap-2">
                    <Logo />
                    <p className="text-sm text-muted-foreground">
                        Complete care for your best friend.
                    </p>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm md:col-start-3">
                    <div className="grid gap-1">
                        <h3 className="font-semibold">Features</h3>
                        <Link href="/dashboard/translator" className="hover:text-primary transition-colors">Translator</Link>
                        <Link href="/dashboard/health" className="hover:text-primary transition-colors">Health Scan</Link>
                        <Link href="/dashboard/matchmaker" className="hover:text-primary transition-colors">Matchmaker</Link>
                    </div>
                    <div className="grid gap-1">
                        <h3 className="font-semibold">Company</h3>
                        <Link href="/about" className="hover:text-primary transition-colors">About</Link>
                        <Link href="/dashboard/community" className="hover:text-primary transition-colors">Community</Link>
                    </div>
                </div>
            </div>
            <div className="border-t">
                <div className="container flex items-center justify-between px-4 py-4 text-sm text-muted-foreground md:px-6">
                    <p>&copy; {new Date().getFullYear()} All Paws. All rights reserved.</p>
                    <div className="flex gap-4">
                        <Link href="#" className="hover:text-primary transition-colors">Terms of Service</Link>
                        <Link href="#" className="hover:text-primary transition-colors">Privacy Policy</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
