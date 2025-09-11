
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

export default function DashboardPage() {
    const { user } = useAuth();
    const myPets: any[] = []; // Empty array as requested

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
                        <CardContent>
                            <Button asChild variant="outline">
                                <Link href={action.href}>
                                    Go to {action.title.split(' ')[0]} <ArrowRight className="ml-2 w-4 h-4"/>
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                ))}
                 <Card className="flex flex-col items-center justify-center gap-2 p-4 border-2 border-dashed text-center hover:border-primary transition-colors">
                    <PawPrint className="w-8 h-8 text-muted-foreground"/>
                    <CardTitle className="font-headline text-xl">Add a New Pet</CardTitle>
                    <CardDescription>Expand your furry family.</CardDescription>
                    <Button asChild variant="secondary" className="mt-2">
                        <Link href="/dashboard/matchmaker">Add a Pet</Link>
                    </Button>
                </Card>
            </div>

             <Card className="shadow-lg">
                <CardHeader>
                    <CardTitle className="font-headline text-xl">My Pets</CardTitle>
                    <CardDescription>Your furry family members.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-6 md:grid-cols-2">
                    {myPets.length === 0 ? (
                        <div className="md:col-span-2 flex flex-col items-center justify-center gap-2 p-8 border-2 border-dashed rounded-lg text-center">
                            <PawPrint className="w-8 h-8 text-muted-foreground"/>
                            <h3 className="font-semibold">No pets yet!</h3>
                            <p className="text-sm text-muted-foreground">Start by finding your perfect pet match.</p>
                             <Button asChild variant="secondary" className="mt-2">
                                <Link href="/dashboard/matchmaker">Find a Pet</Link>
                            </Button>
                        </div>
                    ) : (
                        myPets.map(pet => {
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
                        })
                    )}
                </CardContent>
            </Card>

        </div>
    );
}
