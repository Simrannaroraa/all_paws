
"use client";

import { useState } from 'react';
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from '@/hooks/use-auth';
import Link from 'next/link';
import { Eye, EyeOff } from 'lucide-react';

export default function LoginPage() {
  const { signIn, signUp } = useAuth();

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupError, setSignupError] = useState('');
  
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);


  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    signIn(loginEmail, loginPassword).catch(error => {
      setLoginError("Invalid credentials. Please check your email and password.");
    });
  };
  
  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    setSignupError('');
    signUp(signupName, signupEmail, signupPassword).catch(error => {
      if (error.code === 'auth/email-already-in-use') {
        setSignupError("An account with this email already exists. Please try logging in.");
      } else {
        setSignupError("Invalid credentials. Please try again.");
      }
    });
  };

  return (
    <div className="container flex items-center justify-center py-12 px-4">
      <Card className="w-full max-w-md mx-auto shadow-2xl">
        <Tabs defaultValue="login" className="w-full">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-headline">Welcome to All Paws</CardTitle>
            <CardDescription>
              Sign in to your account or create a new one to get started.
            </CardDescription>
            <TabsList className="grid w-full grid-cols-2 mx-auto mt-4">
              <TabsTrigger value="login" onClick={() => setSignupError('')}>Login</TabsTrigger>
              <TabsTrigger value="signup" onClick={() => setLoginError('')}>Sign Up</TabsTrigger>
            </TabsList>
          </CardHeader>
          
          <TabsContent value="login">
            <form onSubmit={handleLogin}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="login-email">Email</Label>
                  <Input id="login-email" type="email" placeholder="m@example.com" required value={loginEmail} onChange={e => setLoginEmail(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="login-password">Password</Label>
                     <Link href="/forgot-password" passHref legacyBehavior>
                        <a className="text-sm text-muted-foreground hover:underline">Forgot password?</a>
                    </Link>
                  </div>
                  <div className="relative">
                    <Input id="login-password" type={showLoginPassword ? 'text' : 'password'} required value={loginPassword} onChange={e => setLoginPassword(e.target.value)} />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground"
                      onClick={() => setShowLoginPassword(prev => !prev)}
                    >
                      {showLoginPassword ? <EyeOff className="h-4 w-4"/> : <Eye className="h-4 w-4"/>}
                    </Button>
                  </div>
                  {loginError && <p className="text-sm text-destructive mt-1">{loginError}</p>}
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-4">
                <Button className="w-full" type="submit">Login</Button>
              </CardFooter>
            </form>
          </TabsContent>

          <TabsContent value="signup">
            <form onSubmit={handleSignUp}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signup-name">Name</Label>
                  <Input id="signup-name" placeholder="Your Name" required value={signupName} onChange={e => setSignupName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-email">Email</Label>
                  <Input id="signup-email" type="email" placeholder="m@example.com" required value={signupEmail} onChange={e => setSignupEmail(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-password">Password</Label>
                   <div className="relative">
                    <Input id="signup-password" type={showSignupPassword ? 'text' : 'password'} required value={signupPassword} onChange={e => setSignupPassword(e.target.value)} />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground"
                      onClick={() => setShowSignupPassword(prev => !prev)}
                    >
                      {showSignupPassword ? <EyeOff className="h-4 w-4"/> : <Eye className="h-4 w-4"/>}
                    </Button>
                  </div>
                  {signupError && <p className="text-sm text-destructive mt-1">{signupError}</p>}
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-4">
                <Button className="w-full" type="submit">Create Account</Button>
              </CardFooter>
            </form>
          </TabsContent>
          
          <div className="px-6 pb-6">
              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">
                    Or
                  </span>
                </div>
              </div>
              <div className="mt-4 text-center text-sm">
                <Link href="/" className="underline text-muted-foreground">
                    Continue as a guest
                </Link>
              </div>
          </div>
        </Tabs>
      </Card>
    </div>
  );
}
