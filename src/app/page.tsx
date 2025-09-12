
"use client";

import {Button} from '@/components/ui/button';
import {Card, CardDescription, CardHeader, CardTitle, CardContent} from '@/components/ui/card';
import {PawPrint, Stethoscope, Users, MessageSquare, MapPin, ArrowRight, CalendarCheck, UserPlus, Sparkles} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useAuth } from '@/hooks/use-auth';

const features = [
  {
    icon: <PawPrint className="h-8 w-8 text-primary" />,
    title: 'Pet Mood Translator',
    href: '/features#translator',
  },
  {
    icon: <Stethoscope className="h-8 w-8 text-primary" />,
    title: 'Health Scan',
    href: '/features#health',
  },
  {
    icon: <Users className="h-8 w-8 text-primary" />,
    title: 'Pet Matchmaker',
    href: '/features#matchmaker',
  },
  {
    icon: <MessageSquare className="h-8 w-8 text-primary" />,
    title: 'Community Forum',
    href: '/features#community',
  },
  {
    icon: <MapPin className="h-8 w-8 text-primary" />,
    title: 'Vet Finder',
    href: '/features#vet-finder',
  },
  {
    icon: <CalendarCheck className="h-8 w-8 text-primary" />,
    title: 'Reminders',
    href: '/features#reminders',
  }
];

const howItWorksSteps = [
  {
    icon: <UserPlus className="h-8 w-8 text-primary" />,
    title: 'Create Your Profile',
    description: 'Sign up and create a personalized profile for you and your pet to unlock all features.'
  },
  {
    icon: <Sparkles className="h-8 w-8 text-primary" />,
    title: 'Access AI Tools',
    description: "Use our AI-powered tools like the Mood Translator and Health Scanner to get insights about your pet."
  },
  {
    icon: <Users className="h-8 w-8 text-primary" />,
    title: 'Join the Community',
    description: 'Connect with other pet lovers, share stories, and get advice in our community forum.'
  },
]

export default function Home() {
    const heroImage = PlaceHolderImages.find(img => img.id === 'hero-1');
    const { user } = useAuth();

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1">
        <section className="w-full py-6 md:py-8">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
              <div className="flex flex-col justify-center space-y-4">
                <div className="space-y-2">
                  <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none font-headline bg-clip-text text-transparent bg-gradient-to-br from-primary to-green-300">
                    Complete Care for Your Best Friend
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    All Paws provides everything you need to keep your pet happy and healthy, from AI-powered health insights to a vibrant community of fellow pet lovers.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  {user ? (
                     <Button asChild size="lg">
                        <Link href="/dashboard">Go to Dashboard</Link>
                     </Button>
                  ) : (
                    <Button asChild size="lg">
                      <Link href="/login">Get Started</Link>
                    </Button>
                  )}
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
                <Card key={index} className="h-full flex flex-col justify-between hover:shadow-xl transition-shadow duration-300 ease-in-out group min-h-[180px]">
                    <CardHeader className="flex flex-row items-center gap-4">
                      <div className="bg-primary/10 p-4 rounded-full group-hover:scale-110 transition-transform">
                        {feature.icon}
                      </div>
                      <div>
                        <CardTitle className="font-headline">{feature.title}</CardTitle>
                      </div>
                    </CardHeader>
                  </Card>
              ))}
            </div>
          </div>
        </section>
        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline bg-clip-text text-transparent bg-gradient-to-br from-primary to-green-300">How It Works</h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Getting started with All Paws is as easy as one, two, three.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-stretch gap-8 sm:grid-cols-2 md:gap-12 lg:max-w-none lg:grid-cols-3 pt-12">
              {howItWorksSteps.map((step, index) => (
                <Card key={index} className="h-full flex flex-col hover:shadow-xl transition-shadow duration-300 ease-in-out">
                  <CardHeader>
                    <div className="flex items-center gap-4">
                      <div className="bg-primary/10 p-3 rounded-lg">
                        {step.icon}
                      </div>
                      <CardTitle className="font-headline">{step.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{step.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
