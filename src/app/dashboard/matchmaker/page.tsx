"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { petMatcherQuiz } from '@/lib/data';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';
import { ArrowLeft, Check, Sparkles } from 'lucide-react';
import Link from 'next/link';

export default function MatchmakerPage() {
    const [step, setStep] = useState(0);
    const [answers, setAnswers] = useState<string[]>([]);
    const totalSteps = petMatcherQuiz.length;

    const handleNext = (answer: string) => {
        const newAnswers = [...answers];
        newAnswers[step] = answer;
        setAnswers(newAnswers);
        if (step < totalSteps) {
            setStep(step + 1);
        }
    };

    const handleBack = () => {
        if (step > 0) {
            setStep(step - 1);
        }
    };

    const handleRestart = () => {
        setStep(0);
        setAnswers([]);
    };
    
    const matchedPetImage = PlaceHolderImages.find(p => p.id === 'match-1');

    return (
        <div className="max-w-2xl mx-auto">
            <h1 className="text-3xl font-bold tracking-tight font-headline text-center mb-2 bg-clip-text text-transparent bg-gradient-to-br from-primary to-green-300">Pet Matchmaker</h1>
            <p className="text-muted-foreground text-center mb-8">Take this quiz to find your perfect furry friend.</p>
            
            <Card className="shadow-2xl">
                <CardHeader>
                    <Progress value={(step / totalSteps) * 100} className="w-full" />
                </CardHeader>
                <CardContent>
                    {step < totalSteps ? (
                        <div className="space-y-6">
                            <h2 className="text-xl font-semibold text-center">{petMatcherQuiz[step].question}</h2>
                            <RadioGroup
                                onValueChange={(value) => handleNext(value)}
                                className="space-y-2"
                                value={answers[step]}
                            >
                                {petMatcherQuiz[step].options.map((option) => (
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
                            {step > 0 && (
                                <Button variant="ghost" onClick={handleBack}>
                                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                                </Button>
                            )}
                        </div>
                    ) : (
                        <div className="text-center space-y-4 flex flex-col items-center">
                            <div className="p-4 bg-accent rounded-full inline-block">
                                <Check className="w-8 h-8 text-primary" />
                            </div>
                            <h2 className="text-2xl font-bold font-headline">We've found your match!</h2>
                            <p className="text-muted-foreground">Based on your answers, we think you'd get along great with a dog like this!</p>
                            
                            {matchedPetImage && (
                                <Image
                                    src={matchedPetImage.imageUrl}
                                    alt={matchedPetImage.description}
                                    data-ai-hint={matchedPetImage.imageHint}
                                    width={250}
                                    height={250}
                                    className="rounded-full aspect-square object-cover shadow-lg"
                                />
                            )}

                            <CardDescription className="font-semibold text-lg">Energetic & Intelligent Border Collie</CardDescription>
                            
                            <div className="flex gap-4 pt-4">
                               <Button size="lg" asChild>
                                    <Link href="#">
                                        <Sparkles className="mr-2 h-4 w-4" /> Adopt Now
                                    </Link>
                                </Button>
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
