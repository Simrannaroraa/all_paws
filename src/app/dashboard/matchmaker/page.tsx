"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import Image from 'next/image';
import { ArrowLeft, Check, Sparkles, Loader2, Search } from 'lucide-react';
import Link from 'next/link';
import { PetMatcherRecommendation, petMatcher, PetMatcherQuestion } from '@/ai/flows/pet-matcher-flow';
import { useToast } from '@/hooks/use-toast';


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

    const handleOwnerTypeSelect = async (type: 'first-time' | 'owner') => {
        setOwnerType(type);
        setLoading(true);
        setStep('quiz');
        try {
            const response = await petMatcher({ ownerType: type, stage: 'get-questions' });
            if (response.questions) {
                setQuestions(response.questions);
            }
        } catch (error) {
            toast({ variant: "destructive", title: "Error", description: "Could not load quiz questions." });
            setStep('initial');
        } finally {
            setLoading(false);
        }
    };
    
    const handleAnswer = (answer: string) => {
        const currentQuestion = questions[currentQuestionIndex];
        const newAnswers = [...answers, { question: currentQuestion.question, answer }];
        setAnswers(newAnswers);

        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
        }
    };
    
    const handleAnalyze = async () => {
        setLoading(true);
        try {
            const response = await petMatcher({ 
                ownerType: ownerType!,
                answers,
                stage: 'get-recommendations'
            });
            if (response.recommendations) {
                setRecommendations(response.recommendations);
                setStep('results');
            }
        } catch (error) {
             toast({ variant: "destructive", title: "Error", description: "Could not generate recommendations." });
        } finally {
            setLoading(false);
        }
    };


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
    const progress = questions.length > 0 ? ((currentQuestionIndex) / questions.length) * 100 : 0;

    return (
        <div className="flex items-center justify-center min-h-[calc(100vh-8rem)]">
            <div className="max-w-2xl mx-auto w-full">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold tracking-tight font-headline bg-clip-text text-transparent bg-gradient-to-br from-primary to-green-300">Pet Matchmaker</h1>
                    <p className="text-muted-foreground">Take this quiz to find your perfect furry friend.</p>
                </div>
                
                <Card className="shadow-2xl">
                    {step !== 'initial' && (
                        <CardHeader>
                            <Progress value={progress} className="w-full" />
                        </CardHeader>
                    )}
                    <CardContent className="p-6">
                        {loading && step !== 'results' && (
                             <div className="flex flex-col items-center justify-center min-h-[250px] text-center">
                                <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
                                <p className="text-muted-foreground">Loading questions...</p>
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
                                     <Textarea 
                                        placeholder="Your answer..."
                                        onBlur={(e) => handleAnswer(e.target.value)}
                                    />
                                )}
                                 <div className="flex justify-between items-center pt-4">
                                    <Button variant="ghost" onClick={handleBack}>
                                        <ArrowLeft className="mr-2 h-4 w-4" /> Back
                                    </Button>
                                    {currentQuestionIndex === questions.length - 1 && (
                                        <Button onClick={handleAnalyze} disabled={loading}>
                                            {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/>Analyzing...</> : <>Analyze My Match</>}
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
                                        <Card key={pet.breedName} className="p-4 flex flex-col items-center shadow-md">
                                            <CardTitle className="text-lg font-semibold">{pet.breedName}</CardTitle>
                                            <div className="w-full my-4">
                                                <div className="flex justify-between items-center mb-1">
                                                    <span className="text-sm font-medium text-primary">Match</span>
                                                    <span className="text-sm font-medium text-primary">{pet.matchPercentage}%</span>
                                                </div>
                                                <Progress value={pet.matchPercentage} />
                                            </div>
                                            <Button asChild size="sm" className="w-full">
                                                <a href={`https://www.google.com/search?q=${encodeURIComponent(pet.breedName)}`} target="_blank" rel="noopener noreferrer">
                                                    <Search className="mr-2 h-4 w-4" />
                                                    Learn More
                                                </a>
                                            </Button>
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
        </div>
    );
}
