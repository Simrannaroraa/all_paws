
"use client";

import { useState, memo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MapPin, Search, Loader2, AlertCircle } from "lucide-react";
import dynamic from 'next/dynamic';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

const Map = memo(dynamic(() => import('@/components/map'), { 
    ssr: false,
    loading: () => <Skeleton className="w-full h-full" />
}));

export default function VetFinderPage() {
    const [locationInput, setLocationInput] = useState('');
    const [mapCenter, setMapCenter] = useState<[number, number] | null>(null);
    const [zoom, setZoom] = useState(2); // Start with a zoomed-out view
    const [searchedLocation, setSearchedLocation] = useState<string | null>(null);
    const [isSearching, setIsSearching] = useState(false);
    const [isDetecting, setIsDetecting] = useState(false);
    const { toast } = useToast();

    const handleGeocodeSearch = async (query: string) => {
        if (!query.trim()) return;
        
        setIsSearching(true);
        setSearchedLocation(null);

        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`);
            const data = await response.json();

            if (data && data.length > 0) {
                const { lat, lon, display_name } = data[0];
                setMapCenter([parseFloat(lat), parseFloat(lon)]);
                setZoom(13);
                setSearchedLocation(display_name);
            } else {
                toast({
                    variant: "destructive",
                    title: "Location Not Found",
                    description: "Could not find the specified location. Please try a different search term.",
                });
                setMapCenter(null);
            }
        } catch (error) {
            console.error("Geocoding error:", error);
            toast({
                variant: "destructive",
                title: "Search Error",
                description: "Failed to fetch location data. Please check your connection.",
            });
            setMapCenter(null);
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
                    setMapCenter([latitude, longitude]);
                    setZoom(13);
                    
                    // Reverse geocode to get the city name
                    try {
                        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
                        const data = await response.json();
                        setSearchedLocation(data.display_name || "Your Current Location");
                    } catch (error) {
                        console.error("Reverse geocoding error:", error);
                        setSearchedLocation("Your Current Location");
                    }
                    
                    setIsDetecting(false);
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
                            value={locationInput}
                            onChange={(e) => setLocationInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleGeocodeSearch(locationInput)}
                        />
                        <div className="flex gap-2">
                            <Button onClick={() => handleGeocodeSearch(locationInput)} className="w-full sm:w-auto" disabled={isDetecting || isSearching}>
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
                       <Map center={mapCenter || [30, 0]} zoom={mapCenter ? zoom : 2} />
                    </div>
                </CardContent>
                {searchedLocation && (
                    <CardFooter className="flex-col items-start gap-4">
                        <p className="text-sm text-muted-foreground">Showing results for clinics near: <span className="font-semibold text-foreground">{searchedLocation}</span></p>
                        <Button asChild className="w-full">
                            <a href={`https://www.google.com/search?q=pet+clinics+near+${encodeURIComponent(searchedLocation)}`} target="_blank" rel="noopener noreferrer">
                                Learn More on Google
                            </a>
                        </Button>
                    </CardFooter>
                )}
            </Card>
        </div>
    );
}
