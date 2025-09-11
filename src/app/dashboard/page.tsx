"use client";

import { useAuth } from "@/hooks/use-auth";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from 'next/link';
import { ArrowRight, Bot, Camera, Puzzle } from "lucide-react";

const quickActions = [
    {
        title: "Translate Your Pet",
        description: "Upload a photo to understand your pet's mood.",
        href: "/dashboard/translator",
        icon: <Camera className="w-6 h-6 text-primary" />,
    },
    {
        title: "Find a Pet Match",
        description: "Take our quiz to find your perfect new companion.",
        href: "/dashboard/matchmaker",
        icon: <Puzzle className="w-6 h-6 text-primary" />,
    },
    {
        title: "Ask the AI Chatbot",
        description: "Get instant answers to your pet care questions.",
        href: "/dashboard/chatbot",
        icon: <Bot className="w-6 h-6 text-primary" />,
    },
]

export default function DashboardPage() {
    const { user } = useAuth();

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline">
                    Welcome back, {user?.name?.split(' ')[0] || 'User'}!
                </h1>
                <p className="text-muted-foreground">
                    Here's a quick overview of your pet world.
                </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {quickActions.map(action => (
                     <Card key={action.title} className="flex flex-col justify-between hover:shadow-lg transition-shadow">
                        <CardHeader>
                            <div className="flex items-start justify-between">
                                <div>
                                    <CardTitle className="font-headline text-xl mb-1">{action.title}</CardTitle>
                                    <CardDescription>{action.description}</CardDescription>
                                </div>
                                <div className="bg-primary/10 p-3 rounded-lg">
                                    {action.icon}
                                </div>
                            </div>
                        </CardHeader>
                        <div className="p-6 pt-0">
                            <Button asChild variant="outline">
                                <Link href={action.href}>
                                    Go to {action.title.split(' ')[0]} <ArrowRight className="ml-2 w-4 h-4"/>
                                </Link>
                            </Button>
                        </div>
                    </Card>
                ))}
            </div>

             <Card className="shadow-lg">
                <CardHeader>
                    <CardTitle className="font-headline text-xl">Recent Activity</CardTitle>
                    <CardDescription>No recent activity to show.</CardDescription>
                </CardHeader>
            </Card>

        </div>
    );
}
