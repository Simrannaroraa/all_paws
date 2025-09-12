
"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useSavedPets } from "@/hooks/use-saved-pets";
import { Bookmark, Trash2, Search } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"


export default function SavedPetsPage() {
    const { savedPets, removeSavedPet } = useSavedPets();

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline bg-clip-text text-transparent bg-gradient-to-br from-primary to-green-300">
                    Saved Pets
                </h1>
                <p className="text-muted-foreground">
                    A list of pet breeds you're interested in from the Pet Matchmaker.
                </p>
            </div>

            {savedPets.length > 0 ? (
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {savedPets.sort((a,b) => b.savedAt.getTime() - a.savedAt.getTime()).map(pet => (
                        <Card key={pet.breedName} className="shadow-lg flex flex-col">
                            <CardHeader>
                                <CardTitle className="font-headline text-xl">{pet.breedName}</CardTitle>
                                <CardDescription>Saved {formatDistanceToNow(pet.savedAt, { addSuffix: true })}</CardDescription>
                            </CardHeader>
                            <CardContent className="flex-1 space-y-4">
                                <div className="w-full">
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-sm font-medium text-primary">Match</span>
                                        <span className="text-sm font-medium text-primary">{pet.matchPercentage}%</span>
                                    </div>
                                    <Progress value={pet.matchPercentage} />
                                </div>
                                <p className="text-sm text-muted-foreground">{pet.reasoning}</p>
                            </CardContent>
                             <CardFooter className="flex gap-2">
                                <Button asChild size="sm" className="flex-1">
                                    <a href={`https://www.google.com/search?q=${encodeURIComponent(pet.breedName)}`} target="_blank" rel="noopener noreferrer">
                                        <Search className="mr-2 h-4 w-4" />
                                        Learn More
                                    </a>
                                </Button>
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button size="icon" variant="destructive">
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        This will permanently remove {pet.breedName} from your saved pets.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => removeSavedPet(pet.breedName)}>Remove</AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            ) : (
                <Card className="shadow-lg">
                    <CardContent>
                        <div className="flex flex-col items-center justify-center h-64 text-center border-2 border-dashed rounded-lg border-border">
                            <div className="flex items-center justify-center w-16 h-16 mb-4 rounded-full bg-secondary">
                                <Bookmark className="w-8 h-8 text-muted-foreground" />
                            </div>
                            <h3 className="text-lg font-semibold">No Saved Pets Yet</h3>
                            <p className="text-sm text-muted-foreground">Pets you save from the Matchmaker will appear here.</p>
                            <Button asChild className="mt-4">
                                <Link href="/dashboard/matchmaker">Find a Pet Match</Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
