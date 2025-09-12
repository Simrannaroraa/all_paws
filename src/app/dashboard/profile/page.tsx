
"use client";

import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import Image from "next/image";
import { PawPrint, Edit, Upload, Loader2 } from "lucide-react";
import React, { useState, useEffect } from "react";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { db, storage } from "@/lib/firebase";
import { doc, onSnapshot, collection, addDoc, query, where, updateDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { useToast } from "@/hooks/use-toast";

interface UserDetails {
    gender: string;
    age: number;
    avatarUrl: string;
}

interface Pet {
    id: string;
    name: string;
    type: 'Dog' | 'Cat';
    age: number;
    imageUrl: string | null;
}

export default function ProfilePage() {
    const { user, signOut, setUser: setAuthUser } = useAuth();
    const { toast } = useToast();
    
    const [userDetails, setUserDetails] = useState<UserDetails | null>(null);
    const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
    
    const [isAddPetOpen, setIsAddPetOpen] = useState(false);
    const [myPets, setMyPets] = useState<Pet[]>([]);
    
    // Add pet states
    const [newPetName, setNewPetName] = useState('');
    const [newPetType, setNewPetType] = useState<'Dog' | 'Cat'>('Dog');
    const [newPetAge, setNewPetAge] = useState('');
    const [newPetImage, setNewPetImage] = useState<File | null>(null);
    const [newPetImagePreview, setNewPetImagePreview] = useState<string | null>(null);
    const [isUploadingPet, setIsUploadingPet] = useState(false);

     useEffect(() => {
        if (user) {
            const userDocRef = doc(db, 'users', user.uid);
            const unsubscribeUser = onSnapshot(userDocRef, (doc) => {
                if (doc.exists()) {
                    setUserDetails(doc.data() as UserDetails);
                }
            });

            const q = query(collection(db, "pets"), where("ownerId", "==", user.uid));
            const unsubscribePets = onSnapshot(q, (querySnapshot) => {
                const petsData: Pet[] = [];
                querySnapshot.forEach((doc) => {
                    petsData.push({ id: doc.id, ...doc.data() } as Pet);
                });
                setMyPets(petsData);
            });
            return () => {
                unsubscribeUser();
                unsubscribePets();
            };
        }
    }, [user]);

    const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile && user) {
            setIsUploadingAvatar(true);
            try {
                const storageRef = ref(storage, `avatars/${user.uid}/${selectedFile.name}`);
                const snapshot = await uploadBytes(storageRef, selectedFile);
                const avatarUrl = await getDownloadURL(snapshot.ref);

                const userDocRef = doc(db, 'users', user.uid);
                await updateDoc(userDocRef, { avatarUrl });

                if (user) {
                    setAuthUser({ ...user, avatarUrl });
                }

                toast({ title: 'Avatar updated!' });
            } catch (error) {
                console.error("Error updating avatar:", error);
                toast({ variant: 'destructive', title: 'Error', description: 'Failed to update avatar.' });
            } finally {
                setIsUploadingAvatar(false);
            }
        }
    };


    const handlePetFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setNewPetImage(selectedFile);
            setNewPetImagePreview(URL.createObjectURL(selectedFile));
        }
    };
    
    const handleAddPet = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newPetName || !newPetAge || !user) return;

        setIsUploadingPet(true);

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
            setIsUploadingPet(false);
        }
    };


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
                    <div className="flex items-start gap-6">
                        <div className="flex flex-col items-center gap-2">
                           <Avatar className="w-24 h-24 border-2 border-primary/50">
                                {userDetails?.avatarUrl && <AvatarImage src={userDetails.avatarUrl} alt={user?.name} />}
                                <AvatarFallback className="text-3xl">{user?.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                             <Button asChild variant="outline" size="sm">
                                <label htmlFor="avatar-upload" className="cursor-pointer">
                                    {isUploadingAvatar ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Upload className="mr-2 h-4 w-4"/>}
                                    Change
                                    <input id="avatar-upload" type="file" className="sr-only" accept="image/*" onChange={handleAvatarFileChange} disabled={isUploadingAvatar} />
                                </label>
                            </Button>
                        </div>
                        <div className="grid grid-cols-2 gap-4 flex-1">
                            <div>
                                <Label htmlFor="name">Name</Label>
                                <Input id="name" defaultValue={user?.name} disabled />
                            </div>
                            <div>
                                <Label htmlFor="email">Email</Label>
                                <Input id="email" type="email" defaultValue={user?.email || ''} disabled />
                            </div>
                            <div>
                                <Label htmlFor="age">Age</Label>
                                <Input id="age" value={userDetails?.age || ''} disabled />
                            </div>
                             <div>
                                <Label htmlFor="gender">Gender</Label>
                                <Input id="gender" value={userDetails?.gender || ''} disabled />
                            </div>
                        </div>
                    </div>
                </CardContent>
                <CardFooter className="justify-between">
                     <Button variant="outline" disabled>
                        <Edit className="mr-2 h-4 w-4" /> Edit Profile (Soon)
                    </Button>
                    <Button variant="destructive" onClick={signOut}>Log Out</Button>
                </CardFooter>
            </Card>

            <Card className="shadow-lg">
                <CardHeader>
                     <div className="flex justify-between items-center">
                        <div>
                            <CardTitle className="font-headline text-xl">My Pets</CardTitle>
                            <CardDescription>Your furry family members.</CardDescription>
                        </div>
                        <Button variant="outline" onClick={() => setIsAddPetOpen(true)}>Add Pet</Button>
                    </div>
                </CardHeader>
                <CardContent className="grid gap-6 md:grid-cols-2">
                    {myPets.length === 0 ? (
                        <div className="md:col-span-2 flex flex-col items-center justify-center gap-2 p-8 border-2 border-dashed rounded-lg text-center">
                            <PawPrint className="w-8 h-8 text-muted-foreground"/>
                            <p className="text-sm text-muted-foreground">No pets added yet. Click "Add Pet" to get started.</p>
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
                                <Button variant="ghost" size="icon" className="ml-auto" disabled>
                                    <Edit className="h-4 w-4"/>
                                </Button>
                            </div>
                        ))
                    )}
                </CardContent>
            </Card>
            
             <Dialog open={isAddPetOpen} onOpenChange={setIsAddPetOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add a New Pet</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleAddPet} className="space-y-4">
                        <div className="space-y-2">
                            <Label>Pet Type</Label>
                            <RadioGroup value={newPetType} onValueChange={(val) => setNewPetType(val as 'Dog' | 'Cat')} className="flex gap-4">
                                    <Label htmlFor="prof-dog" className="flex items-center p-2 px-4 border rounded-lg cursor-pointer hover:bg-accent hover:text-accent-foreground has-[:checked]:bg-primary has-[:checked]:text-primary-foreground text-sm">
                                    <RadioGroupItem value="Dog" id="prof-dog" className="sr-only" />
                                    <span>Dog</span>
                                </Label>
                                <Label htmlFor="prof-cat" className="flex items-center p-2 px-4 border rounded-lg cursor-pointer hover:bg-accent hover:text-accent-foreground has-[:checked]:bg-primary has-[:checked]:text-primary-foreground text-sm">
                                    <RadioGroupItem value="Cat" id="prof-cat" className="sr-only" />
                                    <span>Cat</span>
                                </Label>
                            </RadioGroup>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="pet-name-prof">Pet's Name</Label>
                            <Input id="pet-name-prof" value={newPetName} onChange={(e) => setNewPetName(e.target.value)} placeholder="e.g., Buddy" required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="pet-age-prof">Pet's Age (years)</Label>
                            <Input id="pet-age-prof" type="number" value={newPetAge} onChange={(e) => setNewPetAge(e.target.value)} placeholder="e.g., 5" required />
                        </div>
                        <div className="space-y-2">
                            <Label>Upload a picture</Label>
                            <div className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed rounded-lg border-border">
                                {newPetImagePreview ? (
                                    <Image src={newPetImagePreview} alt="Pet preview" width={150} height={150} className="object-cover rounded-lg aspect-square" />
                                ) : (
                                    <Upload className="w-12 h-12 text-muted-foreground" />
                                )}
                                <Input id="picture-prof" type="file" accept="image/*" onChange={handlePetFileChange} className="mt-4" />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button type="submit" disabled={isUploadingPet}>{isUploadingPet ? 'Saving...' : 'Save Pet'}</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}

    
