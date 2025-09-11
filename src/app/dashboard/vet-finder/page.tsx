
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { vets } from "@/lib/data";
import { Phone, MapPin, Star, AlertTriangle } from "lucide-react";
import Image from 'next/image';
import { PlaceHolderImages } from "@/lib/placeholder-images";

const StarRating = ({ rating }: { rating: number }) => {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 !== 0;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
    return (
        <div className="flex items-center">
            {[...Array(fullStars)].map((_, i) => <Star key={`full-${i}`} className="w-4 h-4 text-primary fill-primary" />)}
            {halfStar && <Star key="half" className="w-4 h-4 text-primary fill-primary" style={{ clipPath: 'polygon(0 0, 50% 0, 50% 100%, 0 100%)' }} />}
            {[...Array(emptyStars)].map((_, i) => <Star key={`empty-${i}`} className="w-4 h-4 text-primary" />)}
            <span className="ml-2 text-sm text-muted-foreground">{rating}</span>
        </div>
    );
};

export default function VetFinderPage() {
    const mapImage = PlaceHolderImages.find(p => p.id === 'vet-map-1');

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight font-headline bg-clip-text text-transparent bg-gradient-to-br from-primary to-green-300">Find a Vet</h1>
                    <p className="text-muted-foreground">Locate trusted veterinary services near you.</p>
                </div>
                <Button variant="destructive">
                    <AlertTriangle className="mr-2 h-4 w-4" /> Emergency Help
                </Button>
            </div>

            <Card className="shadow-lg overflow-hidden">
                {mapImage && (
                     <Image 
                        src={mapImage.imageUrl}
                        alt={mapImage.description}
                        data-ai-hint={mapImage.imageHint}
                        width={1200}
                        height={400}
                        className="w-full object-cover h-64 md:h-96"
                    />
                )}
            </Card>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {vets.map(vet => (
                    <Card key={vet.id} className="shadow-lg hover:shadow-xl transition-shadow">
                        <CardHeader>
                            <CardTitle>{vet.name}</CardTitle>
                            <StarRating rating={vet.rating} />
                        </CardHeader>
                        <CardContent className="space-y-2 text-sm">
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <MapPin className="w-4 h-4" />
                                <span>{vet.address}</span>
                            </div>
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <Phone className="w-4 h-4" />
                                <span>{vet.phone}</span>
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button asChild className="w-full">
                                <a href={`tel:${vet.phone}`}>
                                    <Phone className="mr-2 h-4 w-4" /> Contact Clinic
                                </a>
                            </Button>
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </div>
    );
}
