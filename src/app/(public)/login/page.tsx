
"use client";

import { useState, useEffect } from 'react';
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
import { Eye, EyeOff } from 'lucide-react';
import { useUser } from '@/firebase';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const { dictionary } = useLanguage();

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/dashboard');
    }
  }, [user, isUserLoading, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    try {
      await login(email, password);
      // Don't push here. Let the useEffect handle it.
    } catch (error) {
       toast({
        variant: "destructive",
        title: dictionary.login.loginFailedTitle,
        description: dictionary.login.loginFailedDescription,
      });
       setIsLoggingIn(false);
    }
  };
  
  const handleDemoLogin = async (role: User['role']) => {
    setIsLoggingIn(true);
    const demoEmail = role === 'ADMIN' ? 'admin@example.com' : 'user@example.com';
    const demoPassword = role === 'ADMIN' ? 'adminpassword' : 'userpassword';
    
    try {
      await login(demoEmail, demoPassword);
    } catch (error) {
       toast({
        variant: "destructive",
        title: dictionary.login.demoLoginFailedTitle,
        description: dictionary.login.demoLoginFailedDescription,
      });
      setIsLoggingIn(false);
    }
  };


  return (
    <Card id="login-card" className="w-full max-w-sm">
      <form id="login-form" onSubmit={handleLogin}>
        <CardHeader id="login-card-header" className="text-center">
          <div id="login-logo-container" className="flex justify-center items-center gap-2 mb-4">
            <Logo id="login-logo" className="h-8 w-8 text-primary" />
            <h1 id="login-app-name" className="text-2xl font-headline font-bold">{dictionary.appName}</h1>
          </div>
          <CardTitle id="login-title" className="font-headline text-2xl">{dictionary.login.title}</CardTitle>
          <CardDescription id="login-description">{dictionary.login.description}</CardDescription>
        </CardHeader>
        <CardContent id="login-card-content" className="grid gap-4">
          <div id="email-field-group" className="grid gap-2">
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
          <div id="password-field-group" className="grid gap-2 relative">
            <Label htmlFor="password">{dictionary.login.passwordLabel}</Label>
            <Input 
              id="password" 
              type={showPassword ? "text" : "password"} 
              required 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isLoggingIn}
              className="pr-10"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-1 top-7 h-7 w-7 text-muted-foreground"
              onClick={() => setShowPassword(!showPassword)}
              disabled={isLoggingIn}
              id="toggle-password-visibility"
            >
              {showPassword ? <EyeOff /> : <Eye />}
              <span className="sr-only">Toggle password visibility</span>
            </Button>
          </div>
        </CardContent>
        <CardFooter id="login-card-footer" className="flex flex-col gap-4">
          <Button id="login-button" type="submit" className="w-full" disabled={isLoggingIn}>
            {isLoggingIn ? dictionary.login.loggingInButton : dictionary.login.loginButton}
          </Button>
           <div id="signup-link-container" className="mt-4 text-center text-sm">
            {dictionary.login.noAccount}{" "}
            <Link href="/register" id="signup-link" className="underline">
              {dictionary.login.signUpLink}
            </Link>
          </div>
          <div id="or-divider" className="relative w-full">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span id="or-text" className="bg-card px-2 text-muted-foreground">
                {dictionary.login.orContinueWith}
              </span>
            </div>
          </div>
          <div id="demo-login-buttons" className="grid grid-cols-2 gap-4 w-full">
            <Button id="demo-user-button" variant="outline" onClick={() => handleDemoLogin('NORMAL')} disabled={isLoggingIn}>{dictionary.login.demoUserButton}</Button>
            <Button id="demo-admin-button" variant="outline" onClick={() => handleDemoLogin('ADMIN')} disabled={isLoggingIn}>{dictionary.login.demoAdminButton}</Button>
          </div>
          <div id="language-switcher-container" className="mt-4">
             <LanguageSwitcher />
          </div>
        </CardFooter>
      </form>
    </Card>
  );
}
