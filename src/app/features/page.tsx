import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Bot, MapPin, MessageSquare, PawPrint, Puzzle, Stethoscope } from 'lucide-react';
import Image from 'next/image';

const features = [
  {
    id: 'translator',
    icon: <PawPrint className="h-8 w-8 text-primary" />,
    title: 'Pet Mood Translator',
    description: "Ever wondered what your furry friend is thinking? With our advanced AI, you can translate your pet's mood simply by uploading a photo. Understand their emotions better and strengthen your bond.",
    imageId: 'pet-2'
  },
  {
    id: 'health',
    icon: <Stethoscope className="h-8 w-8 text-primary" />,
    title: 'Health Scan',
    description: 'Get personalized, AI-driven health insights for your pet. Just provide a few details and a photo, and our system will generate recommendations for feeding, exercise, and potential health concerns to watch out for.',
    imageId: 'pet-care-3'
  },
  {
    id: 'matchmaker',
    icon: <Puzzle className="h-8 w-8 text-primary" />,
    title: 'Pet Matchmaker',
    description: "Looking for a new companion? Take our fun and interactive quiz to find the perfect pet that matches your lifestyle and personality. Your next best friend is just a few clicks away.",
    imageId: 'match-1'
  },
  {
    id: 'community',
    icon: <MessageSquare className="h-8 w-8 text-primary" />,
    title: 'Community Forum',
    description: 'Join a vibrant community of fellow pet lovers. Share stories, ask for advice, and connect with people who are as passionate about animals as you are. It’s the perfect place to learn and make new friends.',
    imageId: 'community-1'
  },
  {
    id: 'chatbot',
    icon: <Bot className="h-8 w-8 text-primary" />,
    title: 'AI Chatbot',
    description: "Have a pressing question about your pet's care? Our AI-powered chatbot is available 24/7 to provide instant, helpful answers. From diet to behavior, get reliable information whenever you need it.",
    imageId: 'pet-1'
  },
  {
    id: 'vet-finder',
    icon: <MapPin className="h-8 w-8 text-primary" />,
    title: 'Vet Finder',
    description: 'Quickly locate trusted veterinary services in your area. In an emergency or for a routine check-up, our Vet Finder makes it easy to get professional care for your pet.',
    imageId: 'vet-map-1'
  },
];


export default function FeaturesPage() {
    return (
        <div className="container mx-auto px-4 md:px-6 py-12 md:py-24">
            <section className="text-center mb-16">
                <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl font-headline">
                    We Offer a Range of Services to Meet Your Needs
                </h1>
                <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl mt-4">
                    Explore our comprehensive suite of tools designed for the ultimate well-being of your beloved pets.
                </p>
            </section>
            
            <div className="space-y-24">
                {features.map((feature, index) => {
                    const featureImage = PlaceHolderImages.find(p => p.id === feature.imageId);
                    const isReversed = index % 2 !== 0;

                    return (
                        <section id={feature.id} key={feature.id} className="scroll-mt-20">
                            <div className={`grid gap-12 lg:grid-cols-2 lg:gap-24 items-center`}>
                                <div className={`flex flex-col justify-center space-y-4 ${isReversed ? 'lg:order-last' : ''}`}>
                                    <div className="flex items-center gap-4">
                                        <div className="bg-primary/10 p-3 rounded-lg">
                                          {feature.icon}
                                        </div>
                                        <h2 className="text-3xl font-bold tracking-tighter font-headline">{feature.title}</h2>
                                    </div>
                                    <p className="max-w-[600px] text-muted-foreground md:text-lg">
                                        {feature.description}
                                    </p>
                                </div>
                                <div className="flex items-center justify-center">
                                    {featureImage && (
                                        <Image
                                            src={featureImage.imageUrl}
                                            width={600}
                                            height={400}
                                            alt={featureImage.description}
                                            data-ai-hint={featureImage.imageHint}
                                            className="mx-auto aspect-video overflow-hidden rounded-xl object-cover shadow-2xl"
                                        />
                                    )}
                                </div>
                            </div>
                        </section>
                    );
                })}
            </div>
        </div>
    );
}
