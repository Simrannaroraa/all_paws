
"use client";

import { Logo } from "@/components/logo";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Button } from "../ui/button";
import { Mail, Phone, Twitter, Instagram, Facebook } from "lucide-react";
import React, { useState } from 'react';
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";


export function Footer() {
    const pathname = usePathname();
    const [showSuccessDialog, setShowSuccessDialog] = useState(false);
    const { toast } = useToast();

    // Hide footer on certain pages
    if (pathname.startsWith('/onboarding')) {
      return null;
    }

    const handleFormSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);

        try {
            const response = await fetch(form.action, {
                method: form.method,
                body: data,
                headers: {
                    'Accept': 'application/json'
                }
            });

            if (response.ok) {
                form.reset();
                setShowSuccessDialog(true);
            } else {
                 toast({
                    variant: "destructive",
                    title: "Submission Error",
                    description: "There was a problem sending your message. Please try again.",
                });
            }
        } catch (error) {
             toast({
                variant: "destructive",
                title: "Network Error",
                description: "Could not submit the form. Please check your connection.",
            });
        }
    };


    return (
        <>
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
                        <form
                            action="https://formspree.io/f/movnypby"
                            method="POST"
                            onSubmit={handleFormSubmit}
                            className="space-y-2"
                        >
                            <Input type="email" name="email" placeholder="Your email" className="h-9" required />
                            <Textarea name="message" placeholder="Your query" rows={3} required />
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

            <AlertDialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Query Submitted!</AlertDialogTitle>
                    <AlertDialogDescription>
                        Thank you for contacting us. We have received your message and will get back to you shortly.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogAction onClick={() => setShowSuccessDialog(false)}>OK</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
