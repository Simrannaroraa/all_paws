
"use client";

import { useState } from 'react';
import { Button } from "./ui/button";
import { MessageCircle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from './ui/dialog';
import { Chatbot } from './chatbot';

export function ChatWidget() {
    const [open, setOpen] = useState(false);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                 <div className="fixed bottom-6 right-6 z-50">
                    <Button size="icon" className="w-14 h-14 rounded-full shadow-lg">
                        <MessageCircle className="w-7 h-7" />
                        <span className="sr-only">Open Chatbot</span>
                    </Button>
                </div>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px] p-0 flex flex-col h-[70vh]">
                 <DialogHeader className="p-6 pb-2">
                    <DialogTitle>AI Chatbot</DialogTitle>
                    <DialogDescription>
                        Get instant answers to your pet care questions.
                    </DialogDescription>
                </DialogHeader>
                <Chatbot />
            </DialogContent>
        </Dialog>
    );
}
