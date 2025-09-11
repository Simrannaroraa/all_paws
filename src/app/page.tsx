import {Button} from '@/components/ui/button';
import {Card, CardDescription, CardHeader, CardTitle} from '@/components/ui/card';
import {PawPrint, Stethoscope, Users, MessageSquare, Bot, MapPin, ArrowRight} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const features = [
  {
    icon: <PawPrint className="h-8 w-8 text-primary" />,
    title: 'Pet Mood Translator',
    description: "Translate your pet's mood from a photo or sound.",
    href: '/features#translator',
  },
  {
    icon: <Stethoscope className="h-8 w-8 text-primary" />,
    title: 'Health Scan',
    description: 'Get AI-driven health insights for your pet.',
    href: '/features#health',
  },
  {
    icon: <Users className="h-8 w-8 text-primary" />,
    title: 'Pet Matchmaker',
    description: 'Find the perfect new companion with our quiz.',
    href: '/features#matchmaker',
  },
  {
    icon: <MessageSquare className="h-8 w-8 text-primary" />,
    title: 'Community Forum',
    description: 'Connect with fellow pet lovers and share stories.',
    href: '/features#community',
  },
  {
    icon: <Bot className="h-8 w-8 text-primary" />,
    title: 'AI Chatbot',
    description: 'Get instant answers to your pet care questions.',
    href: '/features#chatbot',
  },
  {
    icon: <MapPin className="h-8 w-8 text-primary" />,
    title: 'Vet Finder',
    description: 'Locate nearby veterinary services in an instant.',
    href: '/features#vet-finder',
  },
];

export default function Home() {
    const heroImage = PlaceHolderImages.find(img => img.id === 'hero-1');

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
              <div className="flex flex-col justify-center space-y-4">
                <div className="space-y-2">
                  <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none font-headline bg-clip-text text-transparent bg-gradient-to-br from-neutral-900 to-neutral-600">
                    Complete Care for Your Best Friend
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    All Paws provides everything you need to keep your pet happy and healthy, from AI-powered health insights to a vibrant community of fellow pet lovers.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Button asChild size="lg">
                    <Link href="/login">Get Started</Link>
                  </Button>
                  <Button asChild variant="outline" size="lg">
                    <Link href="/features">Learn More</Link>
                  </Button>
                </div>
              </div>
              <div className="flex items-center justify-center">
                 {heroImage && (
                    <Image
                    src={heroImage.imageUrl}
                    width={600}
                    height={400}
                    alt={heroImage.description}
                    data-ai-hint={heroImage.imageHint}
                    className="mx-auto aspect-video overflow-hidden rounded-xl object-cover sm:w-full lg:order-last lg:aspect-square shadow-2xl"
                  />
                 )}
              </div>
            </div>
          </div>
        </section>
        <section id="features" className="w-full py-12 md:py-24 lg:py-32 bg-white">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4">
              <div className="flex flex-col items-start justify-center space-y-2 text-left">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline bg-clip-text text-transparent bg-gradient-to-br from-primary to-green-300">
                  We Offer a Range of Services<br /> to Meet Your Needs
                </h2>
                 <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    Explore our comprehensive suite of tools for your pet's well-being.
                  </p>
              </div>
               <Button asChild variant="outline">
                  <Link href="/features">
                    Read More <ArrowRight className="ml-2 w-4 h-4" />
                  </Link>
                </Button>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:max-w-none lg:grid-cols-3 pt-12">
              {features.map((feature, index) => (
                <Card key={index} className="h-full flex flex-col justify-between hover:shadow-xl transition-shadow duration-300 ease-in-out group">
                    <CardHeader className="flex flex-row items-center gap-4">
                      <div className="bg-primary/10 p-4 rounded-full group-hover:scale-110 transition-transform">
                        {feature.icon}
                      </div>
                      <div>
                        <CardTitle className="font-headline">{feature.title}</CardTitle>
                        <CardDescription>{feature.description}</CardDescription>
                      </div>
                    </CardHeader>
                  </Card>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
