
"use client";

import { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { petMoodTranslator, PetMoodTranslatorOutput } from '@/ai/flows/pet-mood-translator';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Loader2, Upload, Sparkles, AlertCircle, Video, Camera, XCircle } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { cn } from '@/lib/utils';


// Helper to get an emoji for a mood
const getMoodEmoji = (mood: string) => {
    const lowerMood = mood.toLowerCase();
    if (lowerMood.includes('happy')) return '😄';
    if (lowerMood.includes('playful')) return '🎾';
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
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();
  const [isDragging, setIsDragging] = useState(false);

  // Webcam state
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    const getCameraPermission = async () => {
      if (isCameraOpen) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({video: true});
          setHasCameraPermission(true);
  
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch (error) {
          console.error('Error accessing camera:', error);
          setHasCameraPermission(false);
          toast({
            variant: 'destructive',
            title: 'Camera Access Denied',
            description: 'Please enable camera permissions in your browser settings to use this app.',
          });
        }
      }
    };
  
    getCameraPermission();

    // Cleanup function
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [isCameraOpen, toast]);


  const openCamera = () => {
      setFile(null);
      setPreview(null);
      setIsCameraOpen(true);
  };

  const closeCamera = () => {
      setIsCameraOpen(false);
      setHasCameraPermission(null);
  };
  
  const takePicture = () => {
      if (videoRef.current && canvasRef.current) {
          const video = videoRef.current;
          const canvas = canvasRef.current;
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          const context = canvas.getContext('2d');
          context?.drawImage(video, 0, 0, canvas.width, canvas.height);
          
          canvas.toBlob((blob) => {
              if (blob) {
                  const capturedFile = new File([blob], 'webcam-photo.jpg', { type: 'image/jpeg' });
                  processFile(capturedFile);
                  closeCamera();
              }
          }, 'image/jpeg');
      }
  };

  const processFile = (selectedFile: File) => {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setResult(null);
      setError(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
    setError(null);

    try {
      const photoDataUri = await fileToDataURI(file);
      const response = await petMoodTranslator({ photoDataUri });
      setResult(response);

      // Save to history
      const historyColRef = collection(db, 'users', user.uid, 'history');
      await addDoc(historyColRef, {
        type: 'mood',
        data: {
          output: response
        },
        createdAt: serverTimestamp(),
      });

    } catch (error: any) {
      console.error(error);
      if (error.message.includes('503') || error.message.includes('overloaded')) {
          setError("The model is overloaded. Please try again in a few seconds.");
      } else {
          setError("The AI could not process your request. Please try again.");
      }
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
            <div className={cn(!isCameraOpen && 'hidden')}>
              <video ref={videoRef} className="w-full aspect-video rounded-md bg-secondary" autoPlay muted playsInline />
              <canvas ref={canvasRef} className="hidden" />
            </div>

            {!isCameraOpen && (
                 <div
                    onDragEnter={handleDrag} 
                    onDragOver={handleDrag} 
                    onDragLeave={handleDrag} 
                    onDrop={handleDrop}
                    className={cn(
                        "flex flex-col items-center justify-center w-full p-6 border-2 border-dashed rounded-lg border-border transition-colors min-h-[200px]",
                        isDragging && "border-primary bg-primary/10"
                    )}
                 >
                  {preview ? (
                    <Image src={preview} alt="Pet preview" width={200} height={200} className="object-cover rounded-lg aspect-square" />
                  ) : (
                    <div className="text-center">
                        <Upload className="w-12 h-12 text-muted-foreground mx-auto" />
                        <p className="mt-2 text-sm text-muted-foreground">Drag & drop or click to upload</p>
                    </div>
                  )}
                   <Input id="picture" type="file" accept="image/*" onChange={handleFileChange} className="mt-4" />
                </div>
            )}
             
            { hasCameraPermission === false && isCameraOpen && (
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Camera Access Denied</AlertTitle>
                    <AlertDescription>Please enable camera access in your browser settings to use this feature.</AlertDescription>
                </Alert>
            )}

            {!isCameraOpen && (
                <>
                <div className="flex items-center gap-2">
                    <div className="flex-1 border-t" />
                    <span className="text-xs text-muted-foreground">OR</span>
                    <div className="flex-1 border-t" />
                </div>
                <Button onClick={openCamera} variant="outline" className="w-full"><Video className="mr-2 h-4 w-4"/>Use Webcam</Button>
                </>
            )}

             {isCameraOpen && (
                <div className="flex gap-2">
                    <Button onClick={takePicture} className="w-full" disabled={!hasCameraPermission}><Camera className="mr-2 h-4 w-4"/>Take Picture</Button>
                    <Button onClick={closeCamera} variant="outline" className="w-full"><XCircle className="mr-2 h-4 w-4"/>Close Camera</Button>
                </div>
             )}
          </CardContent>
          <CardFooter className="flex-col items-stretch">
            <Button onClick={handleTranslate} disabled={loading || (!file && !isCameraOpen)} className="w-full">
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
            {error && (
                <p className="text-sm text-destructive mt-2 text-center">{error}</p>
            )}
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
