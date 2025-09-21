
"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MapPin, Search, Loader2 } from "lucide-react";
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function VetFinderPage() {
    const [locationInput, setLocationInput] = useState('');
    const [searchedLocation, setSearchedLocation] = useState<string | null>(null);
    const [isSearching, setIsSearching] = useState(false);
    const [isDetecting, setIsDetecting] = useState(false);
    const { toast } = useToast();
    const vetMapImage = PlaceHolderImages.find(p => p.id === 'vet-map-1');
    
    const handleSearch = async (query: string) => {
        if (!query.trim()) return;
        
        setIsSearching(true);
        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`);
            const data = await response.json();
            if (data && data.length > 0) {
                const { display_name } = data[0];
                setSearchedLocation(display_name);
            } else {
                 toast({
                    variant: "destructive",
                    title: "Location Not Found",
                    description: "Could not find the specified location. Please try a different search term.",
                });
            }
        } catch (error) {
             toast({
                variant: "destructive",
                title: "Search Failed",
                description: "An error occurred while searching. Please check your connection.",
            });
        } finally {
            setIsSearching(false);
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

                        if (data && data.address) {
                            const detectedLocation = data.display_name || `${data.address.city || data.address.town}, ${data.address.country}`;
                            setLocationInput(detectedLocation);
                            setSearchedLocation(detectedLocation);
                        } else {
                            throw new Error("Could not find address");
                        }
                    } catch (error) {
                        toast({
                            variant: "destructive",
                            title: "Reverse Geocoding Failed",
                            description: "Could not determine your address from your location.",
                        });
                        const fallbackLocation = `Lat: ${latitude.toFixed(2)}, Lon: ${longitude.toFixed(2)}`;
                        setLocationInput(fallbackLocation);
                        setSearchedLocation(fallbackLocation);
                    } finally {
                        setIsDetecting(false);
                    }
                },
                (error) => {
                     toast({
                        variant: "destructive",
                        title: "Location Error",
                        description: "Could not detect your location. Please ensure you have granted permission.",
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
                            value={locationInput}
                            onChange={(e) => setLocationInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch(locationInput)}
                        />
                        <div className="flex gap-2">
                            <Button onClick={() => handleSearch(locationInput)} className="w-full sm:w-auto" disabled={isDetecting || isSearching}>
                                {isSearching ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Searching...</> : <><Search className="mr-2 h-4 w-4" /> Search</>}
                            </Button>
                            <Button variant="outline" onClick={handleDetectLocation} className="w-full sm:w-auto" disabled={isDetecting || isSearching}>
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
                    <div className="w-full h-96 rounded-lg bg-secondary flex items-center justify-center overflow-hidden">
                        {vetMapImage && <Image
                            src={vetMapImage.imageUrl}
                            alt={vetMapImage.description}
                            data-ai-hint={vetMapImage.imageHint}
                            width={600}
                            height={400}
                            className="object-cover w-full h-full"
                        />}
                    </div>
                </CardContent>
                {searchedLocation && (
                    <CardFooter>
                        <p className="text-sm text-muted-foreground">Showing results for clinics near: <span className="font-semibold text-foreground">{searchedLocation}</span></p>
                    </CardFooter>
                )}
            </Card>
        </div>
    );
}
