
"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MapPin, Search } from "lucide-react";
import Image from 'next/image';

export default function VetFinderPage() {
    const [location, setLocation] = useState('');
    const [searchQuery, setSearchQuery] = useState('');

    const handleSearch = () => {
        if (location.trim()) {
            setSearchQuery(location);
        }
    };
    
    const handleDetectLocation = () => {
        // In a real app, this would use the browser's geolocation API
        const detectedLocation = 'New York, NY';
        setLocation(detectedLocation);
        setSearchQuery(detectedLocation);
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
                            <Button onClick={handleSearch} className="w-full sm:w-auto">
                                <Search className="mr-2 h-4 w-4" /> Search
                            </Button>
                            <Button variant="outline" onClick={handleDetectLocation} className="w-full sm:w-auto">
                                <MapPin className="mr-2 h-4 w-4" /> Detect Location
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
