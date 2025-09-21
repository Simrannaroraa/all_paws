
"use client";

import { useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MapPin, Search, Loader2 } from "lucide-react";
import { useToast } from '@/hooks/use-toast';

export default function VetFinderPage() {
    const [locationInput, setLocationInput] = useState('');
    const [searchedLocation, setSearchedLocation] = useState<string | null>(null);
    const [isSearching, setIsSearching] = useState(false);
    const [isDetecting, setIsDetecting] = useState(false);
    const [mapCenter, setMapCenter] = useState<[number, number]>([51.505, -0.09]);
    const [mapZoom, setMapZoom] = useState(2); // Initial zoom to show the world
    const { toast } = useToast();
    
    // Dynamically import the Map component to avoid SSR issues with Leaflet
    const Map = useMemo(() => dynamic(() => import('@/components/map'), { 
        loading: () => <p>A map is loading...</p>,
        ssr: false 
    }), []);

    const handleSearch = async (query: string) => {
        if (!query.trim()) return;
        
        setIsSearching(true);
        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`);
            const data = await response.json();
            if (data && data.length > 0) {
                const { lat, lon, display_name } = data[0];
                setMapCenter([parseFloat(lat), parseFloat(lon)]);
                setMapZoom(13); // Zoom in on the searched location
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
                    setMapCenter([latitude, longitude]);
                    setMapZoom(13);
                    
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
                        <Map center={mapCenter} zoom={mapZoom} />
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
