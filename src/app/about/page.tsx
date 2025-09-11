import { Logo } from "@/components/logo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { PawPrint, Heart, BrainCircuit } from "lucide-react";
import Image from 'next/image';

const teamMembers = [
    { name: 'Alice Johnson', role: 'Founder & CEO', avatarId: 'avatar-1' },
    { name: 'Bob Williams', role: 'Lead Veterinarian', avatarId: 'avatar-2' },
    { name: 'Charlie Brown', role: 'Head of AI Development', avatarId: 'avatar-3' },
];

const values = [
    {
        icon: <Heart className="h-8 w-8 text-primary" />,
        title: 'Compassion',
        description: 'We believe every pet deserves love, care, and a happy home. Our work is driven by a deep sense of compassion for all animals.'
    },
    {
        icon: <BrainCircuit className="h-8 w-8 text-primary" />,
        title: 'Innovation',
        description: 'We leverage cutting-edge AI to provide pet owners with accessible, intelligent, and personalized care solutions.'
    },
    {
        icon: <PawPrint className="h-8 w-8 text-primary" />,
        title: 'Community',
        description: 'We are committed to building a supportive and engaging community where pet lovers can connect, share, and learn from one another.'
    },
]

export default function AboutPage() {
    const heroImage = PlaceHolderImages.find(img => img.id === 'pet-5');
    
    return (
        <div className="bg-background">
            <div className="container mx-auto px-4 md:px-6 py-12 md:py-24">
                <section className="text-center">
                    <Logo className="justify-center text-4xl" />
                    <h1 className="mt-4 text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl font-headline bg-clip-text text-transparent bg-gradient-to-br from-primary to-green-300">
                        About All Paws
                    </h1>
                    <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl mt-4">
                        We are a passionate team of pet lovers, veterinarians, and tech innovators dedicated to improving the lives of pets and their owners.
                    </p>
                </section>

                {heroImage && (
                    <section className="my-16 md:my-24">
                        <Image
                            src={heroImage.imageUrl}
                            width={1200}
                            height={500}
                            alt={heroImage.description}
                            data-ai-hint={heroImage.imageHint}
                            className="mx-auto aspect-[2.4/1] overflow-hidden rounded-xl object-cover"
                        />
                    </section>
                )}

                <section className="my-12 md:my-24">
                     <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-1 md:gap-12 lg:max-w-none lg:grid-cols-3">
                        {values.map((value) => (
                            <div key={value.title} className="flex flex-col items-center text-center">
                                <div className="bg-primary/10 p-4 rounded-full mb-4">
                                    {value.icon}
                                </div>
                                <h3 className="text-2xl font-bold font-headline">{value.title}</h3>
                                <p className="text-muted-foreground mt-2">{value.description}</p>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="my-12 md:my-24 text-center">
                    <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl font-headline">Meet Our Team</h2>
                    <p className="mx-auto max-w-[700px] text-muted-foreground md:text-lg mt-4">
                        The dedicated individuals making it all happen.
                    </p>
                    <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                        {teamMembers.map((member) => {
                             const avatarImg = PlaceHolderImages.find(p => p.id === member.avatarId);
                             return (
                                <Card key={member.name} className="text-center shadow-lg hover:shadow-xl transition-shadow">
                                    <CardHeader>
                                        <Avatar className="w-24 h-24 mx-auto mb-4">
                                            {avatarImg && <AvatarImage src={avatarImg.imageUrl} alt={member.name} />}
                                            <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <CardTitle>{member.name}</CardTitle>
                                        <CardDescription>{member.role}</CardDescription>
                                    </CardHeader>
                                </Card>
                             )
                        })}
                    </div>
                </section>
            </div>
        </div>
    );
}
