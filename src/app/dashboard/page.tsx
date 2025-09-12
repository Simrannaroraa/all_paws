
"use client";

import { useAuth } from "@/hooks/use-auth";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from 'next/link';
import { ArrowRight, Camera, PawPrint, Edit, HeartPulse, Upload } from "lucide-react";
import Image from "next/image";
import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { db, storage } from "@/lib/firebase";
import { collection, addDoc, query, where, onSnapshot } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { useToast } from "@/hooks/use-toast";

const quickActions = [
    {
        title: "Translate Your Pet",
        description: "Upload a photo to understand your pet's mood.",
        href: "/dashboard/translator",
        icon: <Camera className="w-6 h-6 text-primary" />,
    },
    {
        title: "Health Scan",
        description: "Get AI-driven health insights for your pet.",
        href: "/dashboard/health",
        icon: <HeartPulse className="w-6 h-6 text-primary" />,
    },
]

interface Pet {
    id: string;
    name: string;
    type: 'Dog' | 'Cat';
    age: number;
    imageUrl: string | null;
}

export default function DashboardPage() {
    const { user } = useAuth();
    const { toast } = useToast();
    const [myPets, setMyPets] = useState<Pet[]>([]); 
    const [isAddPetOpen, setIsAddPetOpen] = useState(false);
    
    const [newPetName, setNewPetName] = useState('');
    const [newPetType, setNewPetType] = useState<'Dog' | 'Cat'>('Dog');
    const [newPetAge, setNewPetAge] = useState('');
    const [newPetImage, setNewPetImage] = useState<File | null>(null);
    const [newPetImagePreview, setNewPetImagePreview] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    useEffect(() => {
        if (user) {
            const q = query(collection(db, "pets"), where("ownerId", "==", user.uid));
            const unsubscribe = onSnapshot(q, (querySnapshot) => {
                const petsData: Pet[] = [];
                querySnapshot.forEach((doc) => {
                    petsData.push({ id: doc.id, ...doc.data() } as Pet);
                });
                setMyPets(petsData);
            });
            return () => unsubscribe();
        }
    }, [user]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setNewPetImage(selectedFile);
            setNewPetImagePreview(URL.createObjectURL(selectedFile));
        }
    };
    
    const handleAddPet = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newPetName || !newPetAge || !user) return;
        
        setIsUploading(true);

        try {
            let imageUrl: string | null = null;
            if (newPetImage) {
                const storageRef = ref(storage, `pets/${user.uid}/${newPetImage.name}_${Date.now()}`);
                const snapshot = await uploadBytes(storageRef, newPetImage);
                imageUrl = await getDownloadURL(snapshot.ref);
            }

            await addDoc(collection(db, "pets"), {
                ownerId: user.uid,
                name: newPetName,
                type: newPetType,
                age: parseInt(newPetAge, 10),
                imageUrl: imageUrl,
            });

             // Reset form
            setNewPetName('');
            setNewPetType('Dog');
            setNewPetAge('');
            setNewPetImage(null);
            setNewPetImagePreview(null);
            setIsAddPetOpen(false);
            toast({ title: "Success", description: "Your pet has been added." });

        } catch (error) {
            console.error("Error adding pet: ", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Failed to add pet.' });
        } finally {
            setIsUploading(false);
        }
    };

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
                 <Dialog open={isAddPetOpen} onOpenChange={setIsAddPetOpen}>
                    <DialogTrigger asChild>
                         <Card className="flex flex-col items-center justify-center gap-2 p-4 border-2 border-dashed text-center hover:border-primary transition-colors cursor-pointer">
                            <PawPrint className="w-8 h-8 text-muted-foreground"/>
                            <CardTitle className="font-headline text-xl">Add a New Pet</CardTitle>
                            <CardDescription>Expand your furry family.</CardDescription>
                            <Button variant="secondary" className="mt-2">
                                Add a Pet
                            </Button>
                        </Card>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Add a New Pet</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleAddPet} className="space-y-4">
                            <div className="space-y-2">
                                <Label>Pet Type</Label>
                                <RadioGroup value={newPetType} onValueChange={(val) => setNewPetType(val as 'Dog' | 'Cat')} className="flex gap-4">
                                     <Label htmlFor="dog" className="flex items-center p-2 px-4 border rounded-lg cursor-pointer hover:bg-accent hover:text-accent-foreground has-[:checked]:bg-primary has-[:checked]:text-primary-foreground text-sm">
                                        <RadioGroupItem value="Dog" id="dog" className="sr-only" />
                                        <span>Dog</span>
                                    </Label>
                                    <Label htmlFor="cat" className="flex items-center p-2 px-4 border rounded-lg cursor-pointer hover:bg-accent hover:text-accent-foreground has-[:checked]:bg-primary has-[:checked]:text-primary-foreground text-sm">
                                        <RadioGroupItem value="Cat" id="cat" className="sr-only" />
                                        <span>Cat</span>
                                    </Label>
                                </RadioGroup>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="pet-name">Pet's Name</Label>
                                <Input id="pet-name" value={newPetName} onChange={(e) => setNewPetName(e.target.value)} placeholder="e.g., Buddy" required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="pet-age">Pet's Age (years)</Label>
                                <Input id="pet-age" type="number" value={newPetAge} onChange={(e) => setNewPetAge(e.target.value)} placeholder="e.g., 5" required />
                            </div>
                            <div className="space-y-2">
                                <Label>Upload a picture</Label>
                                <div className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed rounded-lg border-border">
                                    {newPetImagePreview ? (
                                        <Image src={newPetImagePreview} alt="Pet preview" width={150} height={150} className="object-cover rounded-lg aspect-square" />
                                    ) : (
                                        <Upload className="w-12 h-12 text-muted-foreground" />
                                    )}
                                    <Input id="picture" type="file" accept="image/*" onChange={handleFileChange} className="mt-4" />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button type="submit" disabled={isUploading}>{isUploading ? 'Saving...' : 'Save Pet'}</Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

             <Card className="shadow-lg">
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <div>
                            <CardTitle className="font-headline text-xl">My Pets</CardTitle>
                            <CardDescription>Your furry family members.</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="grid gap-6 md:grid-cols-2">
                    {myPets.length === 0 ? (
                        <div className="md:col-span-2 flex flex-col items-center justify-center gap-4 p-8 border-2 border-dashed rounded-lg text-center">
                            <PawPrint className="w-8 h-8 text-muted-foreground"/>
                            <h3 className="font-semibold">No pets yet!</h3>
                            <p className="text-sm text-muted-foreground">Find a new companion to add to your family.</p>
                            <Button asChild>
                                <Link href="/dashboard/matchmaker">Find a Pet Match</Link>
                            </Button>
                        </div>
                    ) : (
                        myPets.map((pet, index) => (
                            <div key={index} className="flex items-center gap-4 p-4 border rounded-lg shadow-sm">
                                <Image 
                                    src={pet.imageUrl || `https://picsum.photos/seed/pet${index}/80/80`}
                                    alt={pet.name}
                                    width={80}
                                    height={80}
                                    className="rounded-full object-cover w-20 h-20"
                                />
                                <div>
                                    <h3 className="font-semibold text-lg">{pet.name}</h3>
                                    <p className="text-sm text-muted-foreground">{pet.type}, {pet.age} years old</p>
                                </div>
                                <Button variant="ghost" size="icon" className="ml-auto">
                                    <Edit className="h-4 w-4"/>
                                </Button>
                            </div>
                        ))
                    )}
                </CardContent>
            </Card>

        </div>
    );
}
