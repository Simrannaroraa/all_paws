
"use client";

import { useAuth } from "@/hooks/use-auth";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from 'next/link';
import { ArrowRight, Camera, PawPrint, Trash2, HeartPulse, Upload, Loader2, MessageSquare } from "lucide-react";
import Image from "next/image";
import React, { useState, useEffect } from "react";
import { db, storage } from "@/lib/firebase";
import { collection, query, onSnapshot, addDoc, deleteDoc, doc } from "firebase/firestore";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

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
    {
        title: "Find a Pet Match",
        description: "Take our quiz to find the perfect companion.",
        href: "/dashboard/matchmaker",
        icon: <PawPrint className="w-6 h-6 text-primary" />,
    },
    {
        title: "AI Chatbot",
        description: "Ask our AI assistant for quick pet care advice.",
        href: "/dashboard/chatbot",
        icon: <MessageSquare className="w-6 h-6 text-primary" />,
    }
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
    
    // Add pet states
    const [isAddPetOpen, setIsAddPetOpen] = useState(false);
    const [newPetName, setNewPetName] = useState('');
    const [newPetType, setNewPetType] = useState<'Dog' | 'Cat'>('Dog');
    const [newPetAge, setNewPetAge] = useState('');
    const [newPetImage, setNewPetImage] = useState<File | null>(null);
    const [newPetImagePreview, setNewPetImagePreview] = useState<string | null>(null);
    const [isUploadingPet, setIsUploadingPet] = useState(false);

    useEffect(() => {
        if (user) {
            const petsColRef = collection(db, "users", user.uid, "pets");
            const q = query(petsColRef);
            const unsubscribe = onSnapshot(q, (querySnapshot) => {
                const petsData: Pet[] = [];
                querySnapshot.forEach((doc) => {
                    petsData.push({ id: doc.id, ...doc.data() } as Pet);
                });
                setMyPets(petsData);
            }, (error) => {
                console.error("Error fetching pets: ", error);
                // Optionally show a toast message if fetching fails
            });
            return () => unsubscribe();
        }
    }, [user]);

    const handlePetFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setNewPetImage(selectedFile);
            setNewPetImagePreview(URL.createObjectURL(selectedFile));
        }
    };
    
    const handleAddPet = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newPetName || !newPetAge || !user) {
            toast({ variant: 'destructive', title: 'Missing Information', description: 'Please fill out all required pet information.' });
            return;
        }

        setIsUploadingPet(true);

         try {
            let imageUrl: string | null = null;
            if (newPetImage) {
                const storageRef = ref(storage, `pets/${user.uid}/${newPetImage.name}_${Date.now()}`);
                const snapshot = await uploadBytes(storageRef, newPetImage);
                imageUrl = await getDownloadURL(snapshot.ref);
            }

            const petsColRef = collection(db, "users", user.uid, "pets");
            await addDoc(petsColRef, {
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
            toast({ variant: 'destructive', title: 'Error', description: 'Failed to add pet. Check permissions and try again.' });
        } finally {
            setIsUploadingPet(false);
        }
    };

    const handleRemovePet = async (petId: string) => {
        if (!user) return;
        try {
            const petDocRef = doc(db, "users", user.uid, "pets", petId);
            await deleteDoc(petDocRef);
            toast({ title: "Pet removed", description: "The pet has been removed from your profile." });
        } catch (error) {
            console.error("Error removing pet: ", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Failed to remove pet.' });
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
            
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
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
                                    Take me there <ArrowRight className="ml-2 w-4 h-4"/>
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                ))}
            </div>

             <Card className="shadow-lg">
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <div>
                            <CardTitle className="font-headline text-xl">My Pets</CardTitle>
                            <CardDescription>Your furry family members.</CardDescription>
                        </div>
                        <Dialog open={isAddPetOpen} onOpenChange={setIsAddPetOpen}>
                            <DialogTrigger asChild>
                                <Button variant="outline">Add Pet</Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Add a New Pet</DialogTitle>
                                </DialogHeader>
                                <form onSubmit={handleAddPet} className="space-y-4">
                                    <div className="space-y-2">
                                        <Label>Pet Type</Label>
                                        <RadioGroup value={newPetType} onValueChange={(val) => setNewPetType(val as 'Dog' | 'Cat')} className="flex gap-4">
                                                <Label htmlFor="dash-dog" className="flex items-center p-2 px-4 border rounded-lg cursor-pointer hover:bg-accent hover:text-accent-foreground has-[:checked]:bg-primary has-[:checked]:text-primary-foreground text-sm">
                                                <RadioGroupItem value="Dog" id="dash-dog" className="sr-only" />
                                                <span>Dog</span>
                                            </Label>
                                            <Label htmlFor="dash-cat" className="flex items-center p-2 px-4 border rounded-lg cursor-pointer hover:bg-accent hover:text-accent-foreground has-[:checked]:bg-primary has-[:checked]:text-primary-foreground text-sm">
                                                <RadioGroupItem value="Cat" id="dash-cat" className="sr-only" />
                                                <span>Cat</span>
                                            </Label>
                                        </RadioGroup>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="pet-name-dash">Pet's Name</Label>
                                        <Input id="pet-name-dash" value={newPetName} onChange={(e) => setNewPetName(e.target.value)} placeholder="e.g., Buddy" required />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="pet-age-dash">Pet's Age (years)</Label>
                                        <Input id="pet-age-dash" type="number" value={newPetAge} onChange={(e) => setNewPetAge(e.target.value)} placeholder="e.g., 5" required />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Upload a picture</Label>
                                        <div className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed rounded-lg border-border">
                                            {newPetImagePreview ? (
                                                <Image src={newPetImagePreview} alt="Pet preview" width={150} height={150} className="object-cover rounded-lg aspect-square" />
                                            ) : (
                                                <Upload className="w-12 h-12 text-muted-foreground" />
                                            )}
                                            <Input id="picture-dash" type="file" accept="image/*" onChange={handlePetFileChange} className="mt-4" />
                                        </div>
                                    </div>
                                    <DialogFooter>
                                        <Button type="submit" disabled={isUploadingPet}>{isUploadingPet ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving...</> : 'Save Pet'}</Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>
                    </div>
                </CardHeader>
                <CardContent className="grid gap-6 md:grid-cols-2">
                    {myPets.length === 0 ? (
                        <div className="md:col-span-2 flex flex-col items-center justify-center gap-4 p-8 border-2 border-dashed rounded-lg text-center">
                            <PawPrint className="w-8 h-8 text-muted-foreground"/>
                            <h3 className="font-semibold">No pets yet!</h3>
                            <p className="text-sm text-muted-foreground">Click "Add Pet" to introduce your furry friend.</p>
                        </div>
                    ) : (
                        myPets.map((pet) => (
                            <div key={pet.id} className="flex items-center gap-4 p-4 border rounded-lg shadow-sm">
                                {pet.imageUrl ? (
                                    <Image 
                                        src={pet.imageUrl}
                                        alt={pet.name}
                                        width={80}
                                        height={80}
                                        className="rounded-full object-cover w-20 h-20"
                                    />
                                ) : (
                                    <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center">
                                        <PawPrint className="w-8 h-8 text-muted-foreground"/>
                                    </div>
                                )}
                                <div className="flex-1">
                                    <h3 className="font-semibold text-lg">{pet.name}</h3>
                                    <p className="text-sm text-muted-foreground">{pet.type}, {pet.age} years old</p>
                                </div>
                                 <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="ghost" size="icon" className="ml-auto flex-shrink-0 h-8 w-8">
                                            <Trash2 className="h-4 w-4 text-destructive/70"/>
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            This action cannot be undone. This will permanently delete {pet.name} from your profile.
                                        </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => handleRemovePet(pet.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </div>
                        ))
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

    

    