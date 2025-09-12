
"use client";

import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Edit, Upload, Loader2 } from "lucide-react";
import React, { useState, useEffect } from "react";
import { db, storage } from "@/lib/firebase";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { useToast } from "@/hooks/use-toast";

interface UserDetails {
    gender: string;
    age: number;
    avatarUrl: string;
}

export default function ProfilePage() {
    const { user, signOut, setUser: setAuthUser } = useAuth();
    const { toast } = useToast();
    
    const [userDetails, setUserDetails] = useState<UserDetails | null>(null);
    const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
    
     useEffect(() => {
        if (user) {
            const userDocRef = doc(db, 'users', user.uid);
            const unsubscribeUser = onSnapshot(userDocRef, (doc) => {
                if (doc.exists()) {
                    setUserDetails(doc.data() as UserDetails);
                }
            });

            return () => {
                unsubscribeUser();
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
        </div>
    );
}
