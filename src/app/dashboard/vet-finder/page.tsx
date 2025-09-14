
"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MapPin, Search, Loader2, AlertCircle } from "lucide-react";
import Image from 'next/image';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';

export default function VetFinderPage() {
    const [location, setLocation] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [isDetecting, setIsDetecting] = useState(false);
    const { toast } = useToast();


    const handleSearch = () => {
        if (location.trim()) {
            setSearchQuery(location);
        }
    };
    
    const handleDetectLocation = () => {
        setIsDetecting(true);
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const { latitude, longitude } = position.coords;
                    
                    try {
                        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
                        const data = await response.json();
                        
                        const city = data.address.city || data.address.town || data.address.village || 'your location';
                        
                        setLocation(city);
                        setSearchQuery(city);

                    } catch (apiError) {
                        console.error("Reverse geocoding error:", apiError);
                        // Fallback to coordinates if API fails
                        const detectedLocation = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
                        setLocation(detectedLocation);
                        setSearchQuery(detectedLocation);
                        toast({
                            variant: "destructive",
                            title: "Could not fetch city name",
                            description: "Displaying coordinates instead.",
                        });
                    } finally {
                        setIsDetecting(false);
                    }
                },
                (error) => {
                    console.error("Geolocation error:", error);
                     toast({
                        variant: "destructive",
                        title: "Location Error",
                        description: "Could not detect your location. Please ensure you have granted permission and try again.",
                    });
                    setIsDetecting(false);
                }
            );
        } else {
             toast({
                variant: "destructive",
                title: "Unsupported Browser",
                description: "Your browser does not support geolocation.",
            });
            setIsDetecting(false);
        }
    };

    return (
        <div className="space-y-8 max-w-4xl mx-auto">
            <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tight font-headline bg-clip-text text-transparent bg-gradient-to-br from-primary to-green-300">Find a Vet</h1>
                <p className="text-muted-foreground">Locate trusted veterinary services near you.</p>
            </div>
            
             <Card className="shadow-lg">
                <CardHeader>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <Input 
                            placeholder="Enter your city or zip code" 
                            className="flex-1"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                        />
                        <div className="flex gap-2">
                            <Button onClick={handleSearch} className="w-full sm:w-auto" disabled={isDetecting}>
                                <Search className="mr-2 h-4 w-4" /> Search
                            </Button>
                            <Button variant="outline" onClick={handleDetectLocation} className="w-full sm:w-auto" disabled={isDetecting}>
                                {isDetecting ? (
                                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Detecting...</>
                                ) : (
                                    <><MapPin className="mr-2 h-4 w-4" /> Detect Location</>
                                )}
                            </Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="w-full h-64 md:h-96 rounded-lg bg-secondary flex items-center justify-center">
                        {searchQuery ? (
                             <Image 
                                src={`https://placehold.co/1200x400/e2e8f0/64748b?text=Map+of+${encodeURIComponent(searchQuery)}`}
                                alt={`Map showing ${searchQuery}`}
                                width={1200}
                                height={400}
                                className="w-full object-cover h-full rounded-lg"
                            />
                        ) : (
                            <div className="text-center text-muted-foreground">
                                <MapPin className="mx-auto h-12 w-12" />
                                <p>Search for a location to see the map</p>
                            </div>
                        )}
                    </div>
                </CardContent>
                {searchQuery && (
                    <CardFooter className="flex-col items-start gap-4">
                        <p className="text-sm text-muted-foreground">Showing results for clinics near: <span className="font-semibold text-foreground">{searchQuery}</span></p>
                        <Button asChild className="w-full">
                            <a href={`https://www.google.com/search?q=pet+clinics+near+${encodeURIComponent(searchQuery)}`} target="_blank" rel="noopener noreferrer">
                                Learn More on Google
                            </a>
                        </Button>
                    </CardFooter>
                )}
            </Card>

        </div>
    );
}
