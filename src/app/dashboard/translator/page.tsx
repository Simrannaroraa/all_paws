
"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { petMoodTranslator, PetMoodTranslatorOutput } from '@/ai/flows/pet-mood-translator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, Upload, Sparkles, AlertCircle, Heart, Bone } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';


// Helper to get an emoji for a mood
const getMoodEmoji = (mood: string) => {
    const lowerMood = mood.toLowerCase();
    if (lowerMood.includes('happy')) return '😄';
    if (lowerMood.includes('playful')) return ' playful 🎾';
    if (lowerMood.includes('sad')) return '😢';
    if (lowerMood.includes('anxious')) return '😟';
    if (lowerMood.includes('calm')) return '😌';
    if (lowerMood.includes('curious')) return '🤔';
    return '🐾';
};

const fileToDataURI = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export default function TranslatorPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<PetMoodTranslatorOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setResult(null);
    }
  };

  const handleTranslate = async () => {
    if (!file || !user) {
      toast({
        variant: "destructive",
        title: "No file or user",
        description: "Please upload a photo and make sure you are logged in.",
      });
      return;
    }
    setLoading(true);
    setResult(null);

    try {
      const photoDataUri = await fileToDataURI(file);
      const response = await petMoodTranslator({ photoDataUri });
      setResult(response);

      // Save to history
      await addDoc(collection(db, 'history'), {
        userId: user.uid,
        type: 'mood',
        data: {
          photo: preview,
          output: response
        },
        createdAt: serverTimestamp(),
      });

    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Translation Failed",
        description: "The AI could not process your request. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight font-headline bg-clip-text text-transparent bg-gradient-to-br from-primary to-green-300">Pet Mood Translator</h1>
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Upload Your Pet's Photo</CardTitle>
            <CardDescription>Let our AI analyze your pet's mood from their picture.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed rounded-lg border-border">
              {preview ? (
                <Image src={preview} alt="Pet preview" width={200} height={200} className="object-cover rounded-lg aspect-square" />
              ) : (
                <Upload className="w-12 h-12 text-muted-foreground" />
              )}
              <Input id="picture" type="file" accept="image/*" onChange={handleFileChange} className="mt-4" />
            </div>
          </CardContent>
          <CardFooter>
            <Button onClick={handleTranslate} disabled={loading || !file} className="w-full">
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Translating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" /> Translate Mood
                </>
              )}
            </Button>
          </CardFooter>
        </Card>
      </div>

      <div className="space-y-6">
        {result && (
          <Card className="shadow-xl bg-gradient-to-br from-card to-secondary/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-2xl font-headline">
                <span>Translation Result</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <Alert>
                  <AlertCircle className="w-4 h-4" />
                  <AlertTitle className="text-xl">
                    {result.mood} {getMoodEmoji(result.mood)}
                  </AlertTitle>
                  <AlertDescription>
                    {result.insights}
                  </AlertDescription>
                </Alert>
                <div className="mt-6">
                    <h3 className="font-semibold mb-2">Care Tips</h3>
                    <ul className="space-y-2 text-sm text-muted-foreground list-disc list-inside">
                        <li>Consider engaging in a playful activity if your pet seems energetic.</li>
                        <li>If your pet appears anxious, create a calm and quiet environment.</li>
                        <li>A happy pet might enjoy a special treat or extra cuddles.</li>
                    </ul>
                </div>
            </CardContent>
             <CardFooter>
                <Button asChild variant="secondary" className="w-full">
                    <Link href="/dashboard/vet-finder">Find Vet Near Me</Link>
                </Button>
            </CardFooter>
          </Card>
        )}
        {!result && !loading && (
             <div className="flex flex-col items-center justify-center h-full p-8 text-center border-2 border-dashed rounded-lg border-border">
                <div className="flex items-center justify-center w-16 h-16 mb-4 rounded-full bg-secondary">
                    <Sparkles className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold">Awaiting Analysis</h3>
                <p className="text-sm text-muted-foreground">Your pet's mood analysis will appear here.</p>
            </div>
        )}
      </div>
    </div>
  );
}

    
