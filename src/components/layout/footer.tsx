
"use client";

import { Logo } from "@/components/logo";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Button } from "../ui/button";
import { Mail, Phone, Twitter, Instagram, Facebook } from "lucide-react";

export function Footer() {
    const pathname = usePathname();

    // Hide footer on certain pages
    if (pathname.startsWith('/onboarding')) {
      return null;
    }

    return (
        <footer className="w-full bg-white border-t">
            <div className="container grid items-start gap-8 px-4 py-12 md:grid-cols-2 md:px-6 lg:grid-cols-4">
                <div className="flex flex-col gap-2">
                    <Logo />
                    <p className="text-sm text-muted-foreground">
                        Complete care for your best friend.
                    </p>
                </div>
                <div className="grid gap-1 text-sm">
                    <h3 className="font-semibold">Quick Links</h3>
                    <Link href="/features" className="hover:text-primary transition-colors">Features</Link>
                    <Link href="/about" className="hover:text-primary transition-colors">About</Link>
                    <Link href="/dashboard/community" className="hover:text-primary transition-colors">Community</Link>
                </div>
                 <div className="grid gap-2 text-sm">
                    <h3 className="font-semibold">Connect</h3>
                    <a href="mailto:contact@allpaws.com" className="flex items-center gap-2 hover:text-primary transition-colors"><Mail className="h-4 w-4" /> contact@allpaws.com</a>
                    <a href="tel:+1234567890" className="flex items-center gap-2 hover:text-primary transition-colors"><Phone className="h-4 w-4" /> (123) 456-7890</a>
                    <div className="flex gap-4 pt-2">
                        <Link href="#"><Twitter className="h-5 w-5 hover:text-primary transition-colors" /></Link>
                        <Link href="#"><Facebook className="h-5 w-5 hover:text-primary transition-colors" /></Link>
                        <Link href="#"><Instagram className="h-5 w-5 hover:text-primary transition-colors" /></Link>
                    </div>
                </div>
                <div className="grid gap-4 text-sm">
                    <h3 className="font-semibold">Contact Us</h3>
                    <form action="https://formspree.io/f/movnypby" method="POST" className="space-y-2">
                        <Input type="email" name="email" placeholder="Your email" className="h-9"/>
                        <Textarea name="message" placeholder="Your query" rows={3} />
                        <Button type="submit" className="w-full">Submit</Button>
                    </form>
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
