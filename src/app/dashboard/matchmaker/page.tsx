
"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import Image from 'next/image';
import { ArrowLeft, Check, Sparkles, Loader2, Search, Bookmark } from 'lucide-react';
import Link from 'next/link';
import { PetMatcherRecommendation, petMatcher, PetMatcherQuestion } from '@/ai/flows/pet-matcher-flow';
import { useToast } from '@/hooks/use-toast';
import { petMatcherQuestions } from '@/lib/data';
import { Progress } from '@/components/ui/progress';
import { useSavedPets } from '@/hooks/use-saved-pets';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';


type Answer = { question: string; answer: string };

export default function MatchmakerPage() {
    const [step, setStep] = useState<'initial' | 'quiz' | 'results'>('initial');
    const [loading, setLoading] = useState(false);
    const [questions, setQuestions] = useState<PetMatcherQuestion[]>([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState<Answer[]>([]);
    const [ownerType, setOwnerType] = useState<'first-time' | 'owner' | null>(null);
    const [recommendations, setRecommendations] = useState<PetMatcherRecommendation[]>([]);
    const { toast } = useToast();
    const { addSavedPet, savedPets } = useSavedPets();
    const { user } = useAuth();

    const handleOwnerTypeSelect = (type: 'first-time' | 'owner') => {
        setOwnerType(type);
        setQuestions(petMatcherQuestions[type] as PetMatcherQuestion[]);
        setStep('quiz');
    };
    
    const handleAnswer = (answer: string) => {
        const currentQuestion = questions[currentQuestionIndex];
        const newAnswers = [...answers, { question: currentQuestion.question, answer }];
        setAnswers(newAnswers);

        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
        } else {
            handleAnalyze(newAnswers);
        }
    };

    const saveToHistory = async (data: any) => {
        if (!user) return;
        try {
            const historyColRef = collection(db, 'users', user.uid, 'history');
            await addDoc(historyColRef, {
                type: 'matchmaker-analysis',
                data,
                createdAt: serverTimestamp(),
            });
        } catch (error) {
            console.error("Error saving to history: ", error);
        }
    }
    
    const handleAnalyze = async (finalAnswers: Answer[]) => {
        setLoading(true);
        try {
            const response = await petMatcher({ 
                ownerType: ownerType!,
                answers: finalAnswers,
                stage: 'get-recommendations'
            });
            if (response.recommendations) {
                setRecommendations(response.recommendations);
                setStep('results');
                await saveToHistory({ input: { ownerType, answers: finalAnswers }, output: response.recommendations });
            } else {
                 toast({ variant: "destructive", title: "Error", description: "Could not generate recommendations." });
            }
        } catch (error) {
             toast({ variant: "destructive", title: "Error", description: "Could not generate recommendations." });
        } finally {
            setLoading(false);
        }
    };

    const handleSavePet = (pet: PetMatcherRecommendation) => {
        addSavedPet({
            breedName: pet.breedName,
            matchPercentage: pet.matchPercentage,
            reasoning: pet.reasoning,
        });
        toast({ title: "Pet Saved!", description: `${pet.breedName} has been added to your saved pets.`});
    };

    const isPetSaved = (breedName: string) => {
        return savedPets.some(p => p.breedName === breedName);
    }


    const handleBack = () => {
        if (currentQuestionIndex > 0) {
            setCurrentQuestionIndex(currentQuestionIndex - 1);
            setAnswers(answers.slice(0, -1));
        } else {
            setStep('initial');
            setAnswers([]);
        }
    };
    
    const handleRestart = () => {
        setStep('initial');
        setAnswers([]);
        setQuestions([]);
        setCurrentQuestionIndex(0);
        setRecommendations([]);
        setOwnerType(null);
    };

    const currentQuestion = questions[currentQuestionIndex];

    return (
        <div className="max-w-2xl ml-auto w-full">
            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold tracking-tight font-headline bg-clip-text text-transparent bg-gradient-to-br from-primary to-green-300">Pet Matchmaker</h1>
                <p className="text-muted-foreground">Take this quiz to find your perfect furry friend.</p>
            </div>
            
            <Card className="shadow-2xl">
                <CardContent className="p-6 min-h-[350px] flex flex-col justify-center">
                    {loading && (
                         <div className="flex flex-col items-center justify-center text-center">
                            <Sparkles className="w-12 h-12 text-primary animate-pulse mb-4" />
                            <p className="text-muted-foreground">AI is analyzing...</p>
                        </div>
                    )}

                    {!loading && step === 'initial' && (
                         <div className="space-y-6 text-center">
                            <h2 className="text-xl font-semibold">Do you already own a pet or is this your first time?</h2>
                             <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                <Button size="lg" onClick={() => handleOwnerTypeSelect('first-time')}>First Time Pet Owner</Button>
                                <Button size="lg" variant="outline" onClick={() => handleOwnerTypeSelect('owner')}>I Already Own a Pet</Button>
                             </div>
                        </div>
                    )}

                    {!loading && step === 'quiz' && currentQuestion && (
                        <div className="space-y-6">
                            <h2 className="text-xl font-semibold text-center">{currentQuestion.question}</h2>
                            {currentQuestion.type === 'multiple-choice' && currentQuestion.options && (
                                 <RadioGroup
                                    onValueChange={(value) => handleAnswer(value)}
                                    className="space-y-2"
                                >
                                    {currentQuestion.options.map((option) => (
                                        <Label
                                            key={option}
                                            htmlFor={option}
                                            className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-accent hover:text-accent-foreground has-[:checked]:bg-primary has-[:checked]:text-primary-foreground"
                                        >
                                            <RadioGroupItem value={option} id={option} className="sr-only" />
                                            <span>{option}</span>
                                        </Label>
                                    ))}
                                </RadioGroup>
                            )}
                             {currentQuestion.type === 'text' && (
                                 <form
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        const input = e.currentTarget.elements.namedItem('text-answer') as HTMLTextAreaElement;
                                        handleAnswer(input.value);
                                    }}
                                >
                                    <Textarea 
                                        name="text-answer"
                                        placeholder="Your answer..."
                                    />
                                     <div className="flex justify-end pt-4">
                                        {currentQuestionIndex < questions.length - 1 ? (
                                            <Button type="submit">Next</Button>
                                        ) : (
                                            <Button type="submit">Analyze My Match</Button>
                                        )}
                                    </div>
                                 </form>
                            )}
                             <div className="flex justify-between items-center pt-4">
                                <Button variant="ghost" onClick={handleBack}>
                                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                                </Button>
                                {currentQuestionIndex === questions.length - 1 && currentQuestion.type === 'multiple-choice' && (
                                    <Button onClick={() => handleAnalyze(answers)} disabled={loading}>
                                        {loading ? <><Sparkles className="mr-2 h-4 w-4 animate-pulse"/>AI is analyzing...</> : <>Analyze My Match</>}
                                    </Button>
                                )}
                            </div>
                        </div>
                    )}

                    {step === 'results' && (
                        <div className="text-center space-y-6 flex flex-col items-center">
                            <div className="p-4 bg-accent rounded-full inline-block">
                                <Check className="w-8 h-8 text-primary" />
                            </div>
                            <h2 className="text-2xl font-bold font-headline">We've found your matches!</h2>
                            <p className="text-muted-foreground">Based on your answers, here are some breeds you might love.</p>
                            
                            <div className="grid md:grid-cols-3 gap-4 w-full pt-4">
                                {recommendations.map((pet) => (
                                    <Card key={pet.breedName} className="p-4 flex flex-col items-center shadow-md text-center">
                                        <CardTitle className="text-lg font-semibold">{pet.breedName}</CardTitle>
                                        <div className="w-full my-4">
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="text-sm font-medium text-primary">Match</span>
                                                <span className="text-sm font-medium text-primary">{pet.matchPercentage}%</span>
                                            </div>
                                            <Progress value={pet.matchPercentage} />
                                        </div>
                                        <div className="flex w-full gap-2">
                                            <Button asChild size="sm" className="flex-1">
                                                <a href={`https://www.google.com/search?q=${encodeURIComponent(pet.breedName)}`} target="_blank" rel="noopener noreferrer">
                                                    <Search className="mr-2 h-4 w-4" />
                                                    Learn
                                                </a>
                                            </Button>
                                             <Button size="icon" variant={isPetSaved(pet.breedName) ? "secondary" : "outline"} onClick={() => handleSavePet(pet)} disabled={isPetSaved(pet.breedName)}>
                                                <Bookmark className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </Card>
                                ))}
                            </div>

                            <div className="pt-4">
                                <Button size="lg" variant="outline" onClick={handleRestart}>
                                    Take Quiz Again
                                </Button>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

    

    