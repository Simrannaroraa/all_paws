
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Bot, MapPin, MessageSquare, PawPrint, Puzzle, Stethoscope, CalendarCheck, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const features = [
  {
    id: 'translator',
    icon: <PawPrint className="h-8 w-8 text-primary" />,
    title: 'Pet Mood Translator',
    description: "Ever wondered what your furry friend is thinking? With our advanced AI, you can translate your pet's mood simply by uploading a photo. Understand their emotions better and strengthen your bond. Get insights into whether your pet is happy, anxious, or playful, helping you respond to their needs more effectively. This tool is perfect for both curious cat owners and devoted dog parents who want to deepen their connection with their pets.",
    imageId: 'pet-2',
    href: '/dashboard/translator'
  },
  {
    id: 'health',
    icon: <Stethoscope className="h-8 w-8 text-primary" />,
    title: 'Health Scan',
    description: "Get personalized, AI-driven health insights for your pet. Just provide a few details like their breed, age, and a photo, and our system will generate recommendations for feeding, exercise, and potential health concerns to watch out for. This proactive approach helps you keep your pet in peak condition, providing peace of mind and supporting a long, healthy life for your dog or cat.",
    imageId: 'pet-care-3',
    href: '/dashboard/health'
  },
  {
    id: 'matchmaker',
    icon: <Puzzle className="h-8 w-8 text-primary" />,
    title: 'Pet Matchmaker',
    description: "Looking for a new companion? Take our fun and interactive quiz to find the perfect pet that matches your lifestyle and personality. We consider your activity level, living situation, and preferences to suggest a breed that's right for you. Whether you're looking for an energetic running partner or a calm companion for quiet evenings, your next best friend is just a few clicks away.",
    imageId: 'match-1',
    href: '/dashboard/matchmaker'
  },
  {
    id: 'community',
    icon: <MessageSquare className="h-8 w-8 text-primary" />,
    title: 'Community Forum',
    description: "Join a vibrant community of fellow pet lovers. Share stories, post pictures of your adorable pets, ask for advice, and connect with people who are as passionate about animals as you are. It’s the perfect place to learn, share, and make new friends who understand the joys and challenges of owning a cat or dog. From training tips to cute photo-sharing, our community is your go-to hub.",
    imageId: 'community-1',
    href: '/dashboard/community'
  },
  {
    id: 'vet-finder',
    icon: <MapPin className="h-8 w-8 text-primary" />,
    title: 'Vet Finder',
    description: "Quickly locate trusted veterinary services in your area. Our Vet Finder tool provides a map and list of clinics, complete with contact information and ratings from other pet owners. In an emergency or for a routine check-up, it makes finding professional care for your beloved dog or cat simple and stress-free. Your pet’s health is our priority.",
    imageId: 'vet-map-1',
    href: '/dashboard/vet-finder'
  },
  {
    id: 'reminders',
    icon: <CalendarCheck className="h-8 w-8 text-primary" />,
    title: 'Reminders',
    description: "Never miss a vet appointment, vaccination, or play date again. Our intuitive calendar lets you set and manage reminders for all your pet's important events. Get timely notifications to stay organized and ensure your furry friend receives the best care right on schedule. It's the perfect tool for busy pet parents to manage their responsibilities effortlessly.",
    imageId: 'reminders-1',
    href: '/dashboard/reminders'
  },
];


export default function FeaturesPage() {
    return (
        <div className="container mx-auto px-4 md:px-6 py-12 md:py-24">
            <section className="mb-16">
                <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl font-headline bg-clip-text text-transparent bg-gradient-to-br from-primary to-green-300">
                    We Offer a Range of Services<br />to Meet Your Needs
                </h1>
                <p className="max-w-[700px] text-muted-foreground md:text-xl mt-4">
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
                                        <h2 className="text-3xl font-bold tracking-tighter font-headline bg-clip-text text-transparent bg-gradient-to-br from-primary to-green-300">{feature.title}</h2>
                                    </div>
                                    <p className="max-w-[600px] text-muted-foreground md:text-lg">
                                        {feature.description}
                                    </p>
                                    <div className="pt-2">
                                        <Button asChild>
                                            <Link href={feature.href}>
                                                Try Now <ArrowRight className="ml-2 h-4 w-4" />
                                            </Link>
                                        </Button>
                                    </div>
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
