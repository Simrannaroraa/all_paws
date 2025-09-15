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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import Image from "next/image";

interface UserDetails {
    gender: string;
    age: number;
    avatarUrl: string;
    name: string;
}

export default function ProfilePage() {
    const { user, signOut, setUser: setAuthUser, loading: authLoading } = useAuth();
    const { toast } = useToast();
    
    const [userDetails, setUserDetails] = useState<UserDetails | null>(null);
    const [detailsLoading, setDetailsLoading] = useState(true);
    const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    
    // State for the edit form
    const [editName, setEditName] = useState('');
    const [editAge, setEditAge] = useState('');
    const [editGender, setEditGender] = useState('');
    const [editAvatarFile, setEditAvatarFile] = useState<File | null>(null);
    const [editAvatarPreview, setEditAvatarPreview] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    
     useEffect(() => {
        if (user) {
            setDetailsLoading(true);
            const userDocRef = doc(db, 'users', user.uid);
            const unsubscribeUser = onSnapshot(userDocRef, (doc) => {
                if (doc.exists()) {
                    const data = doc.data() as UserDetails
                    setUserDetails(data);
                    // Pre-fill form state when data is loaded
                    setEditName(data.name || user.name);
                    setEditAge(data.age?.toString() || '');
                    setEditGender(data.gender || '');
                    setEditAvatarPreview(data.avatarUrl || user.avatarUrl || null);
                } else {
                    // Handle case where user doc might not exist yet
                    setEditName(user.name);
                }
                setDetailsLoading(false);
            });

            return () => {
                unsubscribeUser();
            };
        } else if (!authLoading) {
            setDetailsLoading(false);
        }
    }, [user, authLoading]);
    
     const handleAvatarUpload = async (file: File): Promise<string> => {
        if (!user) throw new Error("User not authenticated");
        const storageRef = ref(storage, `avatars/${user.uid}/${file.name}`);
        const snapshot = await uploadBytes(storageRef, file);
        return getDownloadURL(snapshot.ref);
    };

    const handleAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setIsUploadingAvatar(true);
            try {
                const avatarUrl = await handleAvatarUpload(selectedFile);
                const userDocRef = doc(db, 'users', user!.uid);
                await updateDoc(userDocRef, { avatarUrl });

                setAuthUser(prevUser => prevUser ? { ...prevUser, avatarUrl } : null);
                toast({ title: 'Avatar updated!' });
            } catch (error) {
                console.error("Error updating avatar:", error);
                toast({ variant: 'destructive', title: 'Error', description: 'Failed to update avatar.' });
            } finally {
                setIsUploadingAvatar(false);
            }
        }
    };

    const handleProfileUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;
        
        setIsSaving(true);
        try {
            const updatedData: any = {
                name: editName,
                age: parseInt(editAge, 10),
                gender: editGender,
            };

            let newAvatarUrl: string | undefined = undefined;
            if (editAvatarFile) {
                newAvatarUrl = await handleAvatarUpload(editAvatarFile);
                updatedData.avatarUrl = newAvatarUrl;
            }

            const userDocRef = doc(db, 'users', user.uid);
            await updateDoc(userDocRef, updatedData);

            setAuthUser(prevUser => {
                if (!prevUser) return null;
                return { 
                    ...prevUser, 
                    name: updatedData.name,
                    avatarUrl: newAvatarUrl || prevUser.avatarUrl,
                };
            });
            
            toast({ title: "Profile updated successfully!" });
            setIsEditModalOpen(false);
            setEditAvatarFile(null); // Clear the file after upload
        } catch (error) {
            console.error("Error updating profile: ", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Failed to update profile.' });
        } finally {
            setIsSaving(false);
        }
    };
    
    const handleEditAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setEditAvatarFile(file);
            setEditAvatarPreview(URL.createObjectURL(file));
        }
    };


    return (
        <div className="space-y-8 max-w-4xl mx-auto">
            <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline bg-clip-text text-transparent bg-gradient-to-br from-primary to-green-300">Your Profile</h1>
                <p className="text-muted-foreground">Manage your account information.</p>
            </div>

            <Card className="shadow-lg">
                <CardHeader>
                    <CardTitle>Account Details</CardTitle>
                    <CardDescription>This is how your information appears on All Paws.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-start gap-6">
                        <div className="flex flex-col items-center gap-2">
                           <label htmlFor="avatar-upload" className="cursor-pointer group relative">
                                <Avatar className="w-24 h-24 border-2 border-primary/50">
                                    {user?.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user?.name} />}
                                    <AvatarFallback className="text-3xl">{user?.name?.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    {isUploadingAvatar ? <Loader2 className="h-6 w-6 text-white animate-spin"/> : <Upload className="h-6 w-6 text-white" />}
                                </div>
                           </label>
                           <input id="avatar-upload" type="file" className="sr-only" accept="image/*" onChange={handleAvatarFileChange} disabled={isUploadingAvatar} />
                        </div>
                        {detailsLoading ? (
                             <div className="grid grid-cols-2 gap-4 flex-1">
                                <div>
                                    <Label>Name</Label>
                                    <Skeleton className="h-10 w-full" />
                                </div>
                                <div>
                                    <Label>Email</Label>
                                    <Skeleton className="h-10 w-full" />
                                </div>
                                <div>
                                    <Label>Age</Label>
                                    <Skeleton className="h-10 w-full" />
                                </div>
                                 <div>
                                    <Label>Gender</Label>
                                    <Skeleton className="h-10 w-full" />
                                </div>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-4 flex-1">
                                <div>
                                    <Label htmlFor="name">Name</Label>
                                    <Input id="name" value={userDetails?.name || ''} disabled />
                                </div>
                                <div>
                                    <Label htmlFor="email">Email</Label>
                                    <Input id="email" type="email" value={user?.email || ''} disabled />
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
                        )}
                    </div>
                </CardContent>
                <CardFooter className="justify-between">
                     <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
                        <DialogTrigger asChild>
                            <Button variant="outline" disabled={detailsLoading}>
                                <Edit className="mr-2 h-4 w-4" /> Edit Profile
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Edit Your Profile</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={handleProfileUpdate} className="space-y-4">
                               <div className="space-y-2">
                                    <Label>Profile Picture</Label>
                                    <div className="flex items-center gap-4">
                                        <Avatar className="w-20 h-20">
                                            {editAvatarPreview && <AvatarImage src={editAvatarPreview} />}
                                            <AvatarFallback className="text-2xl">{editName?.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <Input id="edit-avatar" type="file" accept="image/*" onChange={handleEditAvatarChange} className="max-w-xs" />
                                    </div>
                               </div>
                               <div className="space-y-2">
                                    <Label htmlFor="edit-name">Name</Label>
                                    <Input id="edit-name" value={editName} onChange={(e) => setEditName(e.target.value)} required />
                               </div>
                               <div className="space-y-2">
                                    <Label htmlFor="edit-age">Age</Label>
                                    <Input id="edit-age" type="number" value={editAge} onChange={(e) => setEditAge(e.target.value)} required />
                               </div>
                               <div className="space-y-2">
                                    <Label>Gender</Label>
                                    <RadioGroup value={editGender} onValueChange={setEditGender} className="flex flex-wrap gap-4">
                                        {['Male', 'Female', 'Other', 'Prefer not to say'].map(type => (
                                             <Label key={type} htmlFor={`edit-${type}`} className="flex items-center p-2 px-3 border rounded-lg cursor-pointer hover:bg-accent hover:text-accent-foreground has-[:checked]:bg-primary has-[:checked]:text-primary-foreground text-sm">
                                                <RadioGroupItem value={type} id={`edit-${type}`} className="sr-only" />
                                                <span>{type}</span>
                                            </Label>
                                        ))}
                                    </RadioGroup>
                               </div>
                               <DialogFooter>
                                    <Button type="submit" disabled={isSaving}>{isSaving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/>Saving...</> : 'Save Changes'}</Button>
                               </DialogFooter>
                            </form>
                        </DialogContent>
                     </Dialog>
                    <Button variant="destructive" onClick={signOut}>Log Out</Button>
                </CardFooter>
            </Card>
        </div>
    );
}
