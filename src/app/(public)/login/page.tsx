"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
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
import { Logo } from "@/components/icons";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from '@/contexts/language-context';
import LanguageSwitcher from '@/components/language-switcher';
import { User } from '@/lib/types';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const { dictionary } = useLanguage();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    const success = await login(email, password);
    if (success) {
      router.push('/dashboard');
    } else {
      toast({
        variant: "destructive",
        title: dictionary.login.loginFailedTitle,
        description: dictionary.login.loginFailedDescription,
      });
    }
    setIsLoggingIn(false);
  };
  
  const handleDemoLogin = async (role: User['role']) => {
    setIsLoggingIn(true);
    const demoEmail = role === 'ADMIN' ? 'admin@example.com' : 'user@example.com';
    const demoPassword = role === 'ADMIN' ? 'adminpassword' : 'userpassword';
    
    const success = await login(demoEmail, demoPassword);
    if (success) {
      router.push('/dashboard');
    } else {
       toast({
        variant: "destructive",
        title: dictionary.login.demoLoginFailedTitle,
        description: dictionary.login.demoLoginFailedDescription,
      });
    }
    setIsLoggingIn(false);
  };


  return (
    <Card className="w-full max-w-sm">
      <form onSubmit={handleLogin}>
        <CardHeader className="text-center">
          <div className="flex justify-center items-center gap-2 mb-4">
            <Logo className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-headline font-bold">{dictionary.appName}</h1>
          </div>
          <CardTitle className="font-headline text-2xl">{dictionary.login.title}</CardTitle>
          <CardDescription>{dictionary.login.description}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="email">{dictionary.login.emailLabel}</Label>
            <Input 
              id="email" 
              type="email" 
              placeholder="m@example.com" 
              required 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoggingIn}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">{dictionary.login.passwordLabel}</Label>
            <Input 
              id="password" 
              type="password" 
              required 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoggingIn}
            />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <Button type="submit" className="w-full" disabled={isLoggingIn}>
            {isLoggingIn ? dictionary.login.loggingInButton : dictionary.login.loginButton}
          </Button>
           <div className="mt-4 text-center text-sm">
            {dictionary.login.noAccount}{" "}
            <Link href="/register" className="underline">
              {dictionary.login.signUpLink}
            </Link>
          </div>
          <div className="relative w-full">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">
                {dictionary.login.orContinueWith}
              </span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 w-full">
            <Button variant="outline" onClick={() => handleDemoLogin('NORMAL')} disabled={isLoggingIn}>{dictionary.login.demoUserButton}</Button>
            <Button variant="outline" onClick={() => handleDemoLogin('ADMIN')} disabled={isLoggingIn}>{dictionary.login.demoAdminButton}</Button>
          </div>
          <div className="mt-4">
             <LanguageSwitcher />
          </div>
        </CardFooter>
      </form>
    </Card>
  );
}
