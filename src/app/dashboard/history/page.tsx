
"use client";

import { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { History, FileHeart, Camera, HeartPulse, Stethoscope, CheckCircle, Puzzle, PawPrint, Bookmark } from "lucide-react";
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { collection, query, where, orderBy, onSnapshot, Timestamp } from 'firebase/firestore';
import { format } from 'date-fns';
import Image from 'next/image';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';

interface HistoryItem {
    id: string;
    userId: string;
    type: 'mood' | 'photo-analysis' | 'details-analysis' | 'matchmaker-analysis' | 'saved-pet';
    data: any;
    createdAt: Timestamp;
}

const getAnalysisIcon = (type: HistoryItem['type']) => {
    switch (type) {
        case 'mood': return <Camera className="w-5 h-5 text-primary" />;
        case 'photo-analysis': return <FileHeart className="w-5 h-5 text-primary" />;
        case 'details-analysis': return <HeartPulse className="w-5 h-5 text-primary" />;
        case 'matchmaker-analysis': return <Puzzle className="w-5 h-5 text-primary" />;
        case 'saved-pet': return <Bookmark className="w-5 h-5 text-primary" />;
        default: return <History className="w-5 h-5 text-primary" />;
    }
}

const getAnalysisTitle = (type: HistoryItem['type']) => {
     switch (type) {
        case 'mood': return 'Mood Translator';
        case 'photo-analysis': return 'Photo Health Analysis';
        case 'details-analysis': return 'Details Health Analysis';
        case 'matchmaker-analysis': return 'Pet Matchmaker';
        case 'saved-pet': return 'Pet Saved';
        default: return 'History';
    }
}

export default function HistoryPage() {
    const { user } = useAuth();
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            setLoading(true);
            const q = query(
                collection(db, "history"), 
                where("userId", "==", user.uid)
            );
            const unsubscribe = onSnapshot(q, (querySnapshot) => {
                const historyData: HistoryItem[] = [];
                querySnapshot.forEach((doc) => {
                    historyData.push({ id: doc.id, ...doc.data() } as HistoryItem);
                });
                // Sort data on the client-side
                historyData.sort((a, b) => {
                    const dateA = a.createdAt ? a.createdAt.toDate().getTime() : 0;
                    const dateB = b.createdAt ? b.createdAt.toDate().getTime() : 0;
                    return dateB - dateA;
                });
                setHistory(historyData);
                setLoading(false);
            }, (error) => {
                console.error("Error fetching history: ", error);
                setLoading(false);
            });
            return () => unsubscribe();
        } else {
            setLoading(false);
        }
    }, [user]);

    const renderHistoryItem = (item: HistoryItem) => {
        switch(item.type) {
            case 'mood':
                return (
                    <div className="flex gap-4">
                        <div>
                            <p className="font-semibold">Mood: <span className="font-normal">{item.data.output.mood}</span></p>
                            <p className="font-semibold">Insights: <span className="font-normal">{item.data.output.insights}</span></p>
                        </div>
                        <Image src={item.data.photo} alt="Analyzed pet" width={100} height={100} className="rounded-md ml-auto object-cover aspect-square" />
                    </div>
                );
            case 'photo-analysis':
                return (
                     <div className="flex gap-4">
                        <div className="space-y-2">
                           <div>
                                <h4 className="font-semibold mb-1 flex items-center gap-2"><Stethoscope className="w-4 h-4"/>Possible Health Issues</h4>
                                <ul className="list-disc list-inside text-sm text-muted-foreground">
                                    {item.data.output.possibleHealthIssues.map((issue: string, i: number) => <li key={i}>{issue}</li>)}
                                </ul>
                           </div>
                            <div>
                                <h4 className="font-semibold mb-1 flex items-center gap-2"><CheckCircle className="w-4 h-4"/>At-Home Care Suggestions</h4>
                                <ul className="list-disc list-inside text-sm text-muted-foreground">
                                    {item.data.output.atHomeCareSuggestions.map((sug: string, i: number) => <li key={i}>{sug}</li>)}
                                </ul>
                           </div>
                        </div>
                        <Image src={item.data.photo} alt="Analyzed pet" width={100} height={100} className="rounded-md ml-auto object-cover aspect-square" />
                    </div>
                );
            case 'details-analysis':
                return (
                    <div className="space-y-2">
                        <div>
                            <h4 className="font-semibold mb-1 flex items-center gap-2"><HeartPulse className="w-4 h-4"/>Nutrition Plan</h4>
                            <p className="text-sm text-muted-foreground">{item.data.output.nutritionPlan}</p>
                        </div>
                         <div>
                            <h4 className="font-semibold mb-1 flex items-center gap-2"><PawPrint className="w-4 h-4"/>Exercise Plan</h4>
                            <p className="text-sm text-muted-foreground">{item.data.output.exercisePlan}</p>
                        </div>
                         <div>
                            <h4 className="font-semibold mb-1 flex items-center gap-2"><Stethoscope className="w-4 h-4"/>Routine Care Plan</h4>
                            <p className="text-sm text-muted-foreground">{item.data.output.routineCarePlan}</p>
                        </div>
                    </div>
                );
            case 'matchmaker-analysis':
                 return (
                    <div className="space-y-4">
                        <h4 className="font-semibold">Your Top 3 Pet Matches:</h4>
                        <div className="grid md:grid-cols-3 gap-4">
                            {item.data.output.map((rec: any, i: number) => (
                                <div key={i} className="p-3 border rounded-lg bg-secondary/50">
                                    <p className="font-semibold">{rec.breedName}</p>
                                    <p className="text-sm text-muted-foreground">{rec.reasoning}</p>
                                    <div className="mt-2">
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="text-xs font-medium text-primary">Match</span>
                                            <span className="text-xs font-medium text-primary">{rec.matchPercentage}%</span>
                                        </div>
                                        <Progress value={rec.matchPercentage} className="h-1"/>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            case 'saved-pet':
                return (
                    <div>
                        <p>You saved a new pet breed: <span className="font-semibold">{item.data.breedName}</span></p>
                        <p className="text-sm text-muted-foreground">{item.data.reasoning}</p>
                         <div className="mt-2">
                            <div className="flex justify-between items-center mb-1">
                                <span className="text-xs font-medium text-primary">Match</span>
                                <span className="text-xs font-medium text-primary">{item.data.matchPercentage}%</span>
                            </div>
                            <Progress value={item.data.matchPercentage} className="h-1"/>
                        </div>
                    </div>
                )
            default:
                return <p>Unknown history type</p>;
        }
    };


    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline bg-clip-text text-transparent bg-gradient-to-br from-primary to-green-300">
                    Your History
                </h1>
                <p className="text-muted-foreground">
                    A log of all your previous scans and activities.
                </p>
            </div>

            {loading ? (
                <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                        <Card key={i} className="shadow-lg">
                           <CardHeader>
                                <Skeleton className="h-5 w-1/3" />
                                <Skeleton className="h-4 w-1/4" />
                           </CardHeader>
                           <CardContent>
                               <Skeleton className="h-10 w-full" />
                           </CardContent>
                        </Card>
                    ))}
                </div>
            ) : history.length > 0 ? (
                <div className="space-y-4">
                    {history.map(item => (
                        <Card key={item.id} className="shadow-lg">
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <div>
                                        <CardTitle className="font-headline text-xl flex items-center gap-2">
                                            {getAnalysisIcon(item.type)}
                                            {getAnalysisTitle(item.type)}
                                        </CardTitle>
                                        <CardDescription>{item.createdAt ? format(item.createdAt.toDate(), 'PPP p') : 'Date not available'}</CardDescription>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent>
                                {renderHistoryItem(item)}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <Card className="shadow-lg">
                    <CardContent>
                         <div className="flex flex-col items-center justify-center h-48 text-center border-2 border-dashed rounded-lg border-border">
                            <div className="flex items-center justify-center w-16 h-16 mb-4 rounded-full bg-secondary">
                                <History className="w-8 h-8 text-muted-foreground" />
                            </div>
                            <h3 className="text-lg font-semibold">No History Yet</h3>
                            <p className="text-sm text-muted-foreground">Your past pet scans and analyses will appear here.</p>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
