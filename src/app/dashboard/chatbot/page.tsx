"use client";

import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Send, Sparkles, Bot } from 'lucide-react';
import { aiChatbotAssistance } from '@/ai/flows/ai-chatbot-assistance';
import { useAuth } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

interface Message {
    sender: 'user' | 'bot';
    text: string;
}

export default function ChatbotPage() {
    const [messages, setMessages] = useState<Message[]>([
        { sender: 'bot', text: "Hello! I'm the All Paws AI assistant. How can I help you with your pet today?" }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const { user } = useAuth();
    const scrollAreaRef = useRef<HTMLDivElement>(null);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMessage: Message = { sender: 'user', text: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setLoading(true);

        try {
            const response = await aiChatbotAssistance({ query: input });
            const botMessage: Message = { sender: 'bot', text: response.answer };
            setMessages(prev => [...prev, botMessage]);
        } catch (error) {
            console.error("Chatbot error:", error);
            const errorMessage: Message = { sender: 'bot', text: "Sorry, I'm having trouble connecting. Please try again later." };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setLoading(false);
        }
    };
    
    useEffect(() => {
       // This is a workaround to scroll to bottom in a ScrollArea
       setTimeout(() => {
            const viewport = scrollAreaRef.current?.querySelector('[data-radix-scroll-area-viewport]');
            if (viewport) {
                viewport.scrollTop = viewport.scrollHeight;
            }
       }, 100);
    }, [messages]);

    return (
        <div className="h-[calc(100vh-4rem)] flex flex-col max-w-3xl mx-auto">
            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold tracking-tight font-headline bg-clip-text text-transparent bg-gradient-to-br from-primary to-green-300">AI Chatbot</h1>
                <p className="text-muted-foreground">Get instant answers to your pet care questions.</p>
            </div>
            
            <Card className="flex-1 flex flex-col shadow-2xl">
                <CardContent className="flex-1 flex flex-col p-0">
                    <ScrollArea className="flex-1 p-6" ref={scrollAreaRef}>
                        <div className="space-y-6">
                            {messages.map((message, index) => (
                                <div
                                    key={index}
                                    className={cn(
                                        "flex items-start gap-3",
                                        message.sender === 'user' ? "justify-end" : "justify-start"
                                    )}
                                >
                                    {message.sender === 'bot' && (
                                        <Avatar className="w-8 h-8">
                                            <div className="w-full h-full flex items-center justify-center bg-primary rounded-full">
                                                <Bot className="w-5 h-5 text-primary-foreground" />
                                            </div>
                                        </Avatar>
                                    )}
                                    <div
                                        className={cn(
                                            "p-3 rounded-lg max-w-xs md:max-w-md",
                                            message.sender === 'user'
                                                ? "bg-primary text-primary-foreground rounded-br-none"
                                                : "bg-secondary rounded-bl-none"
                                        )}
                                    >
                                        <p className="text-sm">{message.text}</p>
                                    </div>
                                    {message.sender === 'user' && (
                                        <Avatar className="w-8 h-8">
                                            <AvatarFallback>{user?.name.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                    )}
                                </div>
                            ))}
                            {loading && (
                                <div className="flex items-start gap-3 justify-start">
                                    <Avatar className="w-8 h-8">
                                        <div className="w-full h-full flex items-center justify-center bg-primary rounded-full">
                                            <Bot className="w-5 h-5 text-primary-foreground" />
                                        </div>
                                    </Avatar>
                                    <div className="p-3 rounded-lg bg-secondary rounded-bl-none">
                                        <div className="flex items-center space-x-2">
                                            <span className="h-2 w-2 bg-muted-foreground rounded-full animate-pulse [animation-delay:-0.3s]"></span>
                                            <span className="h-2 w-2 bg-muted-foreground rounded-full animate-pulse [animation-delay:-0.15s]"></span>
                                            <span className="h-2 w-2 bg-muted-foreground rounded-full animate-pulse"></span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </ScrollArea>
                    <div className="p-4 border-t bg-background">
                        <div className="relative">
                            <Input
                                placeholder="Type your message..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                className="pr-12"
                                disabled={loading}
                            />
                            <Button
                                size="icon"
                                className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                                onClick={handleSend}
                                disabled={loading}
                            >
                                <Send className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
