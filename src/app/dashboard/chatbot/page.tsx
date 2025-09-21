
"use client";

import { Chatbot } from "@/components/chatbot";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ChatbotPage() {
    return (
        <div className="h-[calc(100vh-10rem)] flex flex-col">
             <div className="mb-8">
                <h1 className="text-3xl font-bold tracking-tight font-headline bg-clip-text text-transparent bg-gradient-to-br from-primary to-green-300">AI Chatbot</h1>
                <p className="text-muted-foreground">Get instant answers to your pet care questions.</p>
            </div>
            <Card className="flex-1 flex flex-col shadow-2xl">
                <CardContent className="p-0 flex-1 flex flex-col">
                    <Chatbot />
                </CardContent>
            </Card>
        </div>
    )
}

    