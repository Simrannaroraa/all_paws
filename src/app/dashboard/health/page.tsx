"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { petCareAIRecommendations, PetCareAIRecommendationsOutput } from '@/ai/flows/pet-care-ai-recommendations';
import { Loader2, Sparkles, Upload, FileHeart } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import Image from "next/image";

const fileToDataURI = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
};

const formSchema = z.object({
  breed: z.string().min(1, "Breed is required"),
  age: z.coerce.number().min(0, "Age must be a positive number"),
  weight: z.coerce.number().min(0, "Weight must be a positive number"),
  activityLevel: z.enum(['low', 'moderate', 'high']),
});

export default function HealthPage() {
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [result, setResult] = useState<PetCareAIRecommendationsOutput | null>(null);
    const [loading, setLoading] = useState(false);
    const [formValues, setFormValues] = useState({
        breed: '',
        age: '',
        weight: '',
        activityLevel: 'moderate' as 'low' | 'moderate' | 'high'
    });
    const { toast } = useToast();

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
            setPreview(URL.createObjectURL(selectedFile));
        }
    };
    
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormValues({ ...formValues, [e.target.id]: e.target.value });
    };

    const handleSelectChange = (value: 'low' | 'moderate' | 'high') => {
        setFormValues({ ...formValues, activityLevel: value });
    };

    const handleSubmit = async () => {
        const validation = formSchema.safeParse(formValues);
        if (!validation.success) {
            toast({ variant: "destructive", title: "Invalid form", description: validation.error.errors[0].message });
            return;
        }

        if (!file) {
            toast({ variant: "destructive", title: "No file selected", description: "Please upload a photo of your pet." });
            return;
        }

        setLoading(true);
        setResult(null);

        try {
            const photoDataUri = await fileToDataURI(file);
            const response = await petCareAIRecommendations({ ...validation.data, photoDataUri });
            setResult(response);
        } catch (error) {
            console.error(error);
            toast({ variant: "destructive", title: "Analysis Failed", description: "The AI could not process your request. Please try again." });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="grid gap-8 md:grid-cols-2">
            <div className="space-y-6">
                <h1 className="text-3xl font-bold tracking-tight font-headline bg-clip-text text-transparent bg-gradient-to-br from-primary to-green-300">Pet Health Scan</h1>
                <Card className="shadow-lg">
                    <CardHeader>
                        <CardTitle>Enter Your Pet's Details</CardTitle>
                        <CardDescription>Provide some information for a personalized health analysis.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="breed">Breed</Label>
                                <Input id="breed" placeholder="e.g., Golden Retriever" value={formValues.breed} onChange={handleInputChange} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="age">Age (years)</Label>
                                <Input id="age" type="number" placeholder="e.g., 5" value={formValues.age} onChange={handleInputChange} />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="weight">Weight (kg)</Label>
                                <Input id="weight" type="number" placeholder="e.g., 25" value={formValues.weight} onChange={handleInputChange} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="activityLevel">Activity Level</Label>
                                <Select onValueChange={handleSelectChange} defaultValue={formValues.activityLevel}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select activity level" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="low">Low</SelectItem>
                                        <SelectItem value="moderate">Moderate</SelectItem>
                                        <SelectItem value="high">High</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Photo</Label>
                            <div className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed rounded-lg border-border">
                                {preview ? (
                                    <Image src={preview} alt="Pet preview" width={150} height={150} className="object-cover rounded-lg aspect-square" />
                                ) : (
                                    <Upload className="w-12 h-12 text-muted-foreground" />
                                )}
                                <Input id="picture" type="file" accept="image/*" onChange={handleFileChange} className="mt-4" />
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button onClick={handleSubmit} disabled={loading} className="w-full">
                            {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Analyzing...</> : <><Sparkles className="w-4 h-4 mr-2" /> Get Recommendations</>}
                        </Button>
                    </CardFooter>
                </Card>
            </div>

            <div className="space-y-6">
                {result ? (
                    <Card className="shadow-xl">
                        <CardHeader>
                            <CardTitle className="text-2xl font-headline">AI Care Recommendations</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div>
                                <h3 className="font-semibold text-lg mb-2">Feeding Guidelines</h3>
                                <p className="text-sm text-muted-foreground">{result.feedingGuidelines}</p>
                            </div>
                            <div>
                                <h3 className="font-semibold text-lg mb-2">Exercise Tips</h3>
                                <p className="text-sm text-muted-foreground">{result.exerciseTips}</p>
                            </div>
                            <div>
                                <h3 className="font-semibold text-lg mb-2">Potential Health Concerns</h3>
                                <p className="text-sm text-muted-foreground">{result.potentialHealthConcerns}</p>
                            </div>
                        </CardContent>
                        <CardFooter>
                           <Button asChild variant="secondary" className="w-full">
                                <a href="/dashboard/vet-finder">Find a Vet for a Check-up</a>
                            </Button>
                        </CardFooter>
                    </Card>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full p-8 text-center border-2 border-dashed rounded-lg border-border">
                         <div className="flex items-center justify-center w-16 h-16 mb-4 rounded-full bg-secondary">
                            <FileHeart className="w-8 h-8 text-muted-foreground" />
                         </div>
                        <h3 className="text-lg font-semibold">Awaiting Analysis</h3>
                        <p className="text-sm text-muted-foreground">Your pet's personalized recommendations will appear here.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
