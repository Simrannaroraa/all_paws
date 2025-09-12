
"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Upload, ArrowLeft } from 'lucide-react';
import Image from 'next/image';
import { db, storage } from '@/lib/firebase';
import { collection, addDoc, doc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useToast } from '@/hooks/use-toast';


const onboardingSteps = [
    { id: 'pet-type', title: "Tell us about your pet", description: "First, what kind of furry friend do you have?" },
    { id: 'pet-details', title: "A few more pet details", description: "Let's get to know them better." },
    { id: 'user-details', title: "A little about you", description: "Finally, help us personalize your experience." },
];

export default function OnboardingPage() {
    const [step, setStep] = useState(0);
    const [petType, setPetType] = useState<'Dog' | 'Cat' | ''>('');
    const [petName, setPetName] = useState('');
    const [petAge, setPetAge] = useState('');
    const [petImage, setPetImage] = useState<File | null>(null);
    const [petImagePreview, setPetImagePreview] = useState<string | null>(null);
    const [userName, setUserName] = useState('');
    const [userGender, setUserGender] = useState('');
    const [userAge, setUserAge] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const router = useRouter();
    const { user, setUser: setAuthUser } = useAuth();
    const { toast } = useToast();
    
    // Pre-fill user name if available
    useState(() => {
        if(user?.name) {
            setUserName(user.name);
        }
    });

    const totalSteps = onboardingSteps.length;

    const handleNext = () => {
        if (step < totalSteps - 1) {
            setStep(step + 1);
        }
    };
    
    const handleBack = () => {
        if (step > 0) {
            setStep(step - 1);
        }
    }

    const handleFinish = async () => {
        if (!user) {
            toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in.' });
            return;
        }

        setIsSaving(true);
        try {
            // 1. Update user details
            const userDocRef = doc(db, 'users', user.uid);
            await updateDoc(userDocRef, {
                name: userName,
                age: parseInt(userAge, 10),
                gender: userGender,
            });
            // Update auth context
            setAuthUser({ ...user, name: userName });

            // 2. Add pet details
            let imageUrl: string | null = null;
            if (petImage) {
                const storageRef = ref(storage, `pets/${user.uid}/${petImage.name}_${Date.now()}`);
                const snapshot = await uploadBytes(storageRef, petImage);
                imageUrl = await getDownloadURL(snapshot.ref);
            }
            
            const petsColRef = collection(db, "users", user.uid, "pets");
            await addDoc(petsColRef, {
                name: petName,
                type: petType,
                age: parseInt(petAge, 10),
                imageUrl: imageUrl,
            });
            
            toast({ title: 'Success', description: 'Your information has been saved.' });
            router.push('/dashboard');

        } catch (error) {
            console.error("Error during onboarding:", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Could not save your information.' });
        } finally {
            setIsSaving(false);
        }
    };

    const handleSkip = () => {
        router.push('/dashboard');
    };
    
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setPetImage(selectedFile);
            setPetImagePreview(URL.createObjectURL(selectedFile));
        }
    };

    const isCurrentStepValid = () => {
        switch (step) {
            case 0: return petType !== '';
            case 1: return petName !== '' && petAge !== '';
            case 2: return userName !== '' && userGender !== '' && userAge !== '';
            default: return false;
        }
    };
    

    const renderStepContent = () => {
        switch (step) {
            case 0:
                return (
                    <RadioGroup value={petType} onValueChange={(v) => setPetType(v as 'Dog' | 'Cat')} className="space-y-2">
                        {['Dog', 'Cat'].map(type => (
                             <Label key={type} htmlFor={type} className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-accent hover:text-accent-foreground has-[:checked]:bg-primary has-[:checked]:text-primary-foreground">
                                <RadioGroupItem value={type} id={type} className="sr-only" />
                                <span>{type}</span>
                            </Label>
                        ))}
                    </RadioGroup>
                );
            case 1:
                return (
                    <div className="space-y-4">
                         <div className="space-y-2">
                            <Label htmlFor="pet-name">Pet's Name</Label>
                            <Input id="pet-name" value={petName} onChange={(e) => setPetName(e.target.value)} placeholder="e.g., Buddy" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="pet-age">Pet's Age (years)</Label>
                            <Input id="pet-age" type="number" value={petAge} onChange={(e) => setPetAge(e.target.value)} placeholder="e.g., 5" />
                        </div>
                        <div className="space-y-2">
                             <Label>Upload a picture</Label>
                            <div className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed rounded-lg border-border">
                                {petImagePreview ? (
                                    <Image src={petImagePreview} alt="Pet preview" width={150} height={150} className="object-cover rounded-lg aspect-square" />
                                ) : (
                                    <Upload className="w-12 h-12 text-muted-foreground" />
                                )}
                                <Input id="picture" type="file" accept="image/*" onChange={handleFileChange} className="mt-4" />
                            </div>
                        </div>
                    </div>
                );
            case 2:
                return (
                     <div className="space-y-4">
                         <div className="space-y-2">
                            <Label htmlFor="user-name">Your Name</Label>
                            <Input id="user-name" value={userName} onChange={(e) => setUserName(e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="user-age">Your Age</Label>
                            <Input id="user-age" type="number" value={userAge} onChange={(e) => setUserAge(e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label>Your Gender</Label>
                             <RadioGroup value={userGender} onValueChange={setUserGender} className="flex gap-4">
                                {['Male', 'Female', 'Other', 'Prefer not to say'].map(type => (
                                     <Label key={type} htmlFor={type} className="flex items-center p-2 px-4 border rounded-lg cursor-pointer hover:bg-accent hover:text-accent-foreground has-[:checked]:bg-primary has-[:checked]:text-primary-foreground text-sm">
                                        <RadioGroupItem value={type} id={type} className="sr-only" />
                                        <span>{type}</span>
                                    </Label>
                                ))}
                            </RadioGroup>
                        </div>
                    </div>
                )
            default:
                return null;
        }
    };


    return (
        <div className="flex items-center justify-center min-h-screen py-12 px-4 bg-background">
             <Card className="w-full max-w-lg mx-auto shadow-2xl">
                <CardHeader>
                    <Progress value={((step + 1) / totalSteps) * 100} className="w-full mb-4" />
                    <CardTitle className="text-2xl font-headline bg-clip-text text-transparent bg-gradient-to-br from-primary to-green-300">{onboardingSteps[step].title}</CardTitle>
                    <CardDescription>{onboardingSteps[step].description}</CardDescription>
                </CardHeader>
                <CardContent className="min-h-[250px]">
                    {renderStepContent()}
                </CardContent>
                <CardFooter className="flex justify-between">
                    <div>
                        {step > 0 ? (
                            <Button variant="ghost" onClick={handleBack}><ArrowLeft className="mr-2 h-4 w-4"/>Back</Button>
                        ) : (
                            <Button variant="ghost" onClick={handleSkip}>Skip for now</Button>
                        )}
                    </div>
                    {step < totalSteps - 1 ? (
                        <Button onClick={handleNext} disabled={!isCurrentStepValid()}>Next</Button>
                    ) : (
                        <Button onClick={handleFinish} disabled={!isCurrentStepValid() || isSaving}>
                            {isSaving ? 'Saving...' : 'Finish'}
                        </Button>
                    )}
                </CardFooter>
             </Card>
        </div>
    )
}
