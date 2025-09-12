
"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { petCareAIRecommendations, PetCareAIRecommendationsOutput } from '@/ai/flows/pet-care-ai-recommendations';
import { petPhotoHealthAnalysis, PetPhotoHealthAnalysisOutput } from '@/ai/flows/pet-photo-health-analysis';
import { Loader2, Sparkles, Upload, FileHeart, Stethoscope, HeartPulse, CheckCircle } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import Image from "next/image";
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { cn } from '@/lib/utils';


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
  healthHistory: z.string().optional(),
  behavioralTraits: z.string().optional(),
});

export default function HealthPage() {
    // State for details analysis
    const [detailsResult, setDetailsResult] = useState<PetCareAIRecommendationsOutput | null>(null);
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [formValues, setFormValues] = useState({
        breed: '',
        age: '',
        weight: '',
        activityLevel: 'moderate' as 'low' | 'moderate' | 'high',
        healthHistory: '',
        behavioralTraits: ''
    });

    // State for photo analysis
    const [photoFile, setPhotoFile] = useState<File | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [photoResult, setPhotoResult] = useState<PetPhotoHealthAnalysisOutput | null>(null);
    const [photoLoading, setPhotoLoading] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    
    const { toast } = useToast();
    const { user } = useAuth();

    const saveToHistory = async (type: 'details-analysis' | 'photo-analysis', data: any) => {
        if (!user) return;
        try {
            const historyColRef = collection(db, 'users', user.uid, 'history');
            await addDoc(historyColRef, {
                type,
                data,
                createdAt: serverTimestamp(),
            });
        } catch (error) {
            console.error("Error saving to history: ", error);
        }
    }

    const processFile = (selectedFile: File) => {
        if (selectedFile) {
            setPhotoFile(selectedFile);
            setPhotoPreview(URL.createObjectURL(selectedFile));
        }
    };

    const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            processFile(selectedFile);
        }
    };

    const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setIsDragging(true);
        } else if (e.type === "dragleave") {
            setIsDragging(false);
        }
    };
    
    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            processFile(e.dataTransfer.files[0]);
        }
    };
    
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormValues({ ...formValues, [e.target.id]: e.target.value });
    };

    const handleSelectChange = (value: 'low' | 'moderate' | 'high') => {
        setFormValues({ ...formValues, activityLevel: value });
    };

    const handleDetailsSubmit = async () => {
        const validation = formSchema.safeParse(formValues);
        if (!validation.success) {
            toast({ variant: "destructive", title: "Invalid form", description: validation.error.errors[0].message });
            return;
        }

        setDetailsLoading(true);
        setDetailsResult(null);

        try {
            const response = await petCareAIRecommendations({ ...validation.data });
            setDetailsResult(response);
            await saveToHistory('details-analysis', { input: validation.data, output: response });
        } catch (error) {
            console.error(error);
            toast({ variant: "destructive", title: "Details Analysis Failed", description: "The AI could not process your request. Please try again." });
        } finally {
            setDetailsLoading(false);
        }
    };

    const handlePhotoSubmit = async () => {
        if (!photoFile) {
            toast({ variant: "destructive", title: "No file selected", description: "Please upload a photo for the photo analysis." });
            return;
        }

        setPhotoLoading(true);
        setPhotoResult(null);

        try {
            const photoDataUri = await fileToDataURI(photoFile);
            const response = await petPhotoHealthAnalysis({ photoDataUri });
            setPhotoResult(response);
            await saveToHistory('photo-analysis', { photo: photoPreview, output: response });
        } catch (error) {
            console.error(error);
            toast({ variant: "destructive", title: "Photo Analysis Failed", description: "The AI could not process your request. Please try again." });
        } finally {
            setPhotoLoading(false);
        }
    };

    return (
        <div className="space-y-8">
             <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline bg-clip-text text-transparent bg-gradient-to-br from-primary to-green-300">Pet Health Scan</h1>
                 <p className="text-muted-foreground">Get AI-driven health insights for your pet using two different analysis methods.</p>
            </div>
            <div className="grid gap-8 md:grid-cols-2">
                {/* Left Panel - Pet Details Analysis */}
                <Card className="shadow-lg">
                    <CardHeader>
                        <CardTitle>Pet Details Analysis</CardTitle>
                        <CardDescription>Provide details for a personalized health plan.</CardDescription>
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
                                    <SelectTrigger><SelectValue/></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="low">Low</SelectItem>
                                        <SelectItem value="moderate">Moderate</SelectItem>
                                        <SelectItem value="high">High</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="space-y-2">
                             <Label htmlFor="healthHistory">Health History (optional)</Label>
                             <Textarea id="healthHistory" placeholder="e.g., Allergic to chicken, seasonal skin issues" value={formValues.healthHistory} onChange={handleInputChange} />
                        </div>
                         <div className="space-y-2">
                             <Label htmlFor="behavioralTraits">Behavioral Traits (optional)</Label>
                             <Textarea id="behavioralTraits" placeholder="e.g., Shy around new people, loves to fetch" value={formValues.behavioralTraits} onChange={handleInputChange} />
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button onClick={handleDetailsSubmit} disabled={detailsLoading} className="w-full">
                            {detailsLoading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Analyzing...</> : <><Sparkles className="w-4 h-4 mr-2" /> Get Recommendations</>}
                        </Button>
                    </CardFooter>
                </Card>

                {/* Right Panel - Photo Analysis */}
                <Card className="shadow-lg">
                    <CardHeader>
                        <CardTitle>Analyze from Photo</CardTitle>
                        <CardDescription>Upload a photo for a quick health check.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                         <div className="space-y-2">
                            <Label>Photo</Label>
                             <div 
                                onDragEnter={handleDrag} 
                                onDragOver={handleDrag} 
                                onDragLeave={handleDrag} 
                                onDrop={handleDrop}
                                className={cn(
                                    "flex flex-col items-center justify-center w-full p-4 border-2 border-dashed rounded-lg border-border min-h-[365px] transition-colors",
                                    isDragging && "border-primary bg-primary/10"
                                )}>
                                {photoPreview ? (
                                    <Image src={photoPreview} alt="Pet preview for photo analysis" width={150} height={150} className="object-cover rounded-lg aspect-square" />
                                 ) : (
                                    <div className="text-center">
                                        <Upload className="w-12 h-12 text-muted-foreground mx-auto" />
                                        <p className="mt-2 text-sm text-muted-foreground">Drag & drop or click to upload</p>
                                    </div>
                                )}
                                <Input type="file" id="photo-upload" accept="image/*" onChange={handlePhotoFileChange} className="mt-4" />
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button onClick={handlePhotoSubmit} disabled={photoLoading} className="w-full">
                            {photoLoading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Analyzing...</> : <><Sparkles className="w-4 h-4 mr-2" /> Analyze Photo</>}
                        </Button>
                    </CardFooter>
                </Card>
            </div>
            
            {/* Results Section */}
            <div className="grid gap-8 md:grid-cols-2">
                <div>
                    {detailsResult ? (
                        <Card className="shadow-xl">
                            <CardHeader>
                                <CardTitle className="font-headline">Personalized Health Plan</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <h3 className="font-semibold mb-2 flex items-center gap-2"><HeartPulse className="w-5 h-5 text-primary"/>Nutrition Plan</h3>
                                    <p className="text-sm text-muted-foreground pl-7">{detailsResult.nutritionPlan}</p>
                                </div>
                                <div>
                                    <h3 className="font-semibold mb-2 flex items-center gap-2"><Sparkles className="w-5 h-5 text-primary"/>Exercise Plan</h3>
                                    <p className="text-sm text-muted-foreground pl-7">{detailsResult.exercisePlan}</p>
                                </div>
                                <div>
                                    <h3 className="font-semibold mb-2 flex items-center gap-2"><Stethoscope className="w-5 h-5 text-primary"/>Routine Care Plan</h3>
                                    <p className="text-sm text-muted-foreground pl-7">{detailsResult.routineCarePlan}</p>
                                </div>
                            </CardContent>
                        </Card>
                    ) : !detailsLoading && (
                        <div className="flex flex-col items-center justify-center h-full p-8 text-center border-2 border-dashed rounded-lg border-border">
                            <FileHeart className="w-8 h-8 text-muted-foreground mb-2" />
                            <h3 className="font-semibold">Awaiting Pet Details Analysis</h3>
                        </div>
                    )}
                </div>
                 <div>
                    {photoResult ? (
                        <Card className="shadow-xl">
                            <CardHeader>
                                <CardTitle className="font-headline">Photo Analysis Results</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <h3 className="font-semibold mb-2 flex items-center gap-2"><Stethoscope className="w-5 h-5 text-primary"/>Possible Health Issues</h3>
                                    <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside pl-2">
                                        {photoResult.possibleHealthIssues.map((issue, i) => <li key={i}>{issue}</li>)}
                                    </ul>
                                </div>
                                <div>
                                    <h3 className="font-semibold mb-2 flex items-center gap-2"><CheckCircle className="w-5 h-5 text-primary"/>At-Home Care Suggestions</h3>
                                    <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside pl-2">
                                        {photoResult.atHomeCareSuggestions.map((suggestion, i) => <li key={i}>{suggestion}</li>)}
                                    </ul>
                                </div>
                            </CardContent>
                        </Card>
                    ) : !photoLoading && (
                         <div className="flex flex-col items-center justify-center h-full p-8 text-center border-2 border-dashed rounded-lg border-border">
                            <FileHeart className="w-8 h-8 text-muted-foreground mb-2" />
                            <h3 className="font-semibold">Awaiting Photo Analysis</h3>
                        </div>
                    )}
                </div>
            </div>

            {(detailsResult && photoResult) && (
                 <Card>
                    <CardHeader className="text-center">
                        <CardTitle>Analysis Complete</CardTitle>
                        <CardDescription>Both reports are ready. You can now view a combined summary.</CardDescription>
                    </CardHeader>
                    <CardFooter>
                        <Button className="w-full" disabled>View Detailed Report (Coming Soon)</Button>
                    </CardFooter>
                 </Card>
            )}
        </div>
    );
}

    

    
