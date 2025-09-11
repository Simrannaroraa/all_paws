
"use client";

import { useAuth } from "@/hooks/use-auth";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from 'next/link';
import { ArrowRight, Camera, Puzzle, PawPrint, Edit } from "lucide-react";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import Image from "next/image";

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
]

const myPets = [
  { name: 'Buddy', breed: 'Golden Retriever', imageId: 'pet-1' },
  { name: 'Whiskers', breed: 'Tabby Cat', imageId: 'pet-2' },
];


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
                     <Card key={action.title} className="flex flex-col justify-between hover:shadow-lg transition-shadow min-h-[200px]">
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
                 <Card className="flex flex-col items-center justify-center gap-2 p-4 border-2 border-dashed text-center min-h-[200px] hover:border-primary transition-colors">
                    <div className="bg-primary/10 p-3 rounded-lg">
                        <PawPrint className="w-6 h-6 text-primary"/>
                    </div>
                    <CardTitle className="font-headline text-xl mb-1">Add a New Pet</CardTitle>
                    <CardDescription>Expand your furry family.</CardDescription>
                    <div className="p-6 pt-2">
                        <Button variant="secondary">Add a Pet</Button>
                    </div>
                </Card>
            </div>

             <Card className="shadow-lg">
                <CardHeader>
                    <CardTitle className="font-headline text-xl">My Pets</CardTitle>
                    <CardDescription>Your furry family members.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-6 md:grid-cols-2">
                    {myPets.map(pet => {
                        const petImage = PlaceHolderImages.find(p => p.id === pet.imageId);
                        return (
                            <div key={pet.name} className="flex items-center gap-4 p-4 border rounded-lg">
                                {petImage && (
                                    <Image 
                                        src={petImage.imageUrl}
                                        alt={pet.name}
                                        width={80}
                                        height={80}
                                        className="rounded-full object-cover w-20 h-20"
                                    />
                                )}
                                <div>
                                    <h3 className="font-semibold">{pet.name}</h3>
                                    <p className="text-sm text-muted-foreground">{pet.breed}</p>
                                </div>
                                <Button variant="ghost" size="icon" className="ml-auto">
                                    <Edit className="h-4 w-4"/>
                                </Button>
                            </div>
                        );
                    })}
                </CardContent>
            </Card>

        </div>
    );
}
