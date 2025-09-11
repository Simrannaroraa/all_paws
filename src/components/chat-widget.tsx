"use client";

import Link from "next/link";
import { Button } from "./ui/button";
import { MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";

export function ChatWidget() {
    const pathname = usePathname();

    // Don't show the widget on the chatbot page itself
    if (pathname === '/dashboard/chatbot') {
        return null;
    }

    return (
        <div className="fixed bottom-6 right-6 z-50">
            <Button asChild size="icon" className="w-14 h-14 rounded-full shadow-lg">
                <Link href="/dashboard/chatbot" aria-label="Open Chatbot">
                    <MessageCircle className="w-7 h-7" />
                </Link>
            </Button>
        </div>
    );
}
