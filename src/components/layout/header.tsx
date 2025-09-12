

"use client";

import { useAuth } from '@/hooks/use-auth';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Logo } from '@/components/logo';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { LayoutDashboard, LogOut, User as UserIcon, Menu, Bell, CheckCircle } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet"
import React, { useEffect, useState } from 'react';
import { useReminders } from '@/hooks/use-reminders';
import { format } from 'date-fns';
import { Checkbox } from '../ui/checkbox';
import { ScrollArea } from '../ui/scroll-area';
import { db } from '@/lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';


const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/features', label: 'Features' },
  { href: '/dashboard/community', label: 'Community' },
  { href: '/about', label: 'About' },
];

interface UserDetails {
    avatarUrl: string;
}

export function Header() {
  const { user, signOut, loading } = useAuth();
  const [userDetails, setUserDetails] = useState<UserDetails | null>(null);
  const { reminders, toggleReminder } = useReminders();
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const pendingReminders = reminders.filter(r => !r.completed);

    useEffect(() => {
        if (user) {
            const unsub = onSnapshot(doc(db, "users", user.uid), (doc) => {
                setUserDetails(doc.data() as UserDetails);
            });
            return () => unsub();
        }
    }, [user]);


  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Hide header on certain pages
  if (pathname.startsWith('/onboarding')) {
    return null;
  }
  
  const isDashboard = pathname.startsWith('/dashboard');

  return (
    <header className={cn(
      "sticky top-0 z-50 w-full transition-all duration-300",
       isScrolled || isDashboard ? "bg-background/80 backdrop-blur-sm shadow-md" : ""
    )}>
      <div className="container flex h-20 items-center px-4 md:px-6">
        <Logo />
        <nav className="hidden md:flex items-center justify-center gap-6 text-sm font-medium flex-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "transition-colors hover:text-primary",
                pathname === link.href ? "text-primary font-semibold" : "text-muted-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-4 ml-auto">
          {!loading && (
            <>
              {user ? (
                <>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="relative">
                      <Bell className="h-5 w-5" />
                      {pendingReminders.length > 0 && (
                        <span className="absolute top-2 right-2.5 block h-2 w-2 rounded-full bg-red-500" />
                      )}
                      <span className="sr-only">Notifications</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-80" align="end">
                    <DropdownMenuLabel>Pending Reminders</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <ScrollArea className="h-64">
                       {pendingReminders.length > 0 ? (
                          pendingReminders.map(reminder => (
                            <DropdownMenuItem key={reminder.id} onSelect={(e) => e.preventDefault()} className="flex items-start gap-3">
                               <Checkbox
                                  checked={reminder.completed}
                                  onCheckedChange={() => toggleReminder(reminder.id)}
                                  className="mt-1"
                                />
                                <div className="grid gap-1">
                                  <p className="font-semibold">{reminder.title}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {format(reminder.date, 'MMM d')} at {format(new Date(`1970-01-01T${reminder.time}:00`), 'h:mm a')}
                                  </p>
                                </div>
                            </DropdownMenuItem>
                          ))
                       ) : (
                          <div className="p-4 text-center text-sm text-muted-foreground">
                            No pending reminders.
                          </div>
                       )}
                    </ScrollArea>
                  </DropdownMenuContent>
                </DropdownMenu>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                      <Avatar className="h-10 w-10 border-2 border-primary/50">
                         {userDetails?.avatarUrl && <AvatarImage src={userDetails.avatarUrl} alt={user.name} />}
                        <AvatarFallback>{user.name.charAt(0).toUpperCase()}</AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">{user.name}</p>
                        <p className="text-xs leading-none text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/dashboard">
                        <LayoutDashboard className="mr-2 h-4 w-4" />
                        <span>Dashboard</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                       <Link href="/dashboard/profile">
                        <UserIcon className="mr-2 h-4 w-4" />
                        <span>Profile</span>
                       </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={signOut}>
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Log out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                </>
              ) : (
                <div className="hidden md:flex items-center gap-2">
                  <Button variant="ghost" asChild>
                    <Link href="/login">Login</Link>
                  </Button>
                  <Button asChild>
                    <Link href="/login">Sign Up</Link>
                  </Button>
                </div>
              )}
            </>
          )}
           <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="md:hidden">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Open navigation menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left">
                <div className="flex flex-col gap-6 p-6">
                  <Logo />
                  <nav className="flex flex-col gap-4 text-lg font-medium">
                    {navLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className={cn(
                          "transition-colors hover:text-primary",
                          pathname === link.href ? "text-primary" : "text-muted-foreground"
                        )}
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {link.label}
                      </Link>
                    ))}
                  </nav>
                  {!user && (
                    <div className="flex flex-col gap-2 pt-4 border-t">
                      <Button asChild>
                        <Link href="/login">Sign Up</Link>
                      </Button>
                      <Button variant="ghost" asChild>
                        <Link href="/login">Login</Link>
                      </Button>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
        </div>
      </div>
    </header>
  );
}

    