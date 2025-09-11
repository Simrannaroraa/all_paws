"use client";

import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import Image from "next/image";
import { PawPrint, Edit } from "lucide-react";

const myPets = [
  { name: 'Buddy', breed: 'Golden Retriever', imageId: 'pet-1' },
  { name: 'Whiskers', breed: 'Tabby Cat', imageId: 'pet-2' },
];

export default function ProfilePage() {
    const { user, signOut } = useAuth();
    const avatarImage = PlaceHolderImages.find(p => p.id === 'avatar-1');

    return (
        <div className="space-y-8 max-w-4xl mx-auto">
            <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline bg-clip-text text-transparent bg-gradient-to-br from-primary to-green-300">Your Profile</h1>
                <p className="text-muted-foreground">Manage your account information and pets.</p>
            </div>

            <Card className="shadow-lg">
                <CardHeader>
                    <CardTitle>Account Details</CardTitle>
                    <CardDescription>This is how your information appears on All Paws.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-center gap-6">
                        <Avatar className="w-20 h-20">
                            {avatarImage && <AvatarImage src={avatarImage.imageUrl} alt={user?.name} />}
                            <AvatarFallback className="text-2xl">{user?.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="grid gap-2 flex-1">
                            <div>
                                <Label htmlFor="name">Name</Label>
                                <Input id="name" defaultValue={user?.name} disabled />
                            </div>
                            <div>
                                <Label htmlFor="email">Email</Label>
                                <Input id="email" type="email" defaultValue={user?.email} disabled />
                            </div>
                        </div>
                    </div>
                </CardContent>
                <CardFooter className="justify-between">
                     <Button variant="outline">
                        <Edit className="mr-2 h-4 w-4" /> Edit Profile
                    </Button>
                    <Button variant="destructive" onClick={signOut}>Log Out</Button>
                </CardFooter>
            </Card>

            <Card className="shadow-lg">
                <CardHeader>
                    <CardTitle>My Pets</CardTitle>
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
                     <div className="flex flex-col items-center justify-center gap-2 p-4 border-2 border-dashed rounded-lg text-center">
                        <PawPrint className="w-8 h-8 text-muted-foreground"/>
                        <p className="text-sm text-muted-foreground">Want to add a new pet?</p>
                        <Button variant="secondary">Add a Pet</Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
