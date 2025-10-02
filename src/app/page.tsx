"use client";

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Logo } from '@/components/icons';
import { ArrowRight, LogIn } from 'lucide-react';
import { useLanguage } from '@/contexts/language-context';
import LanguageSwitcher from '@/components/language-switcher';

export default function WelcomePage() {
  const { dictionary } = useLanguage();

  return (
    <div id="welcome-page-container" className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <Card id="welcome-card" className="w-full max-w-md text-center shadow-2xl">
        <CardHeader id="welcome-card-header" className="items-center pb-4">
          <Logo id="welcome-logo" className="h-16 w-16 text-primary mb-4" />
          <CardTitle id="welcome-title" className="text-4xl font-headline font-bold">
            {dictionary.welcome.title}
          </CardTitle>
          <CardDescription id="welcome-description" className="text-lg text-muted-foreground pt-2">
            {dictionary.welcome.description}
          </CardDescription>
        </CardHeader>
        <CardContent id="welcome-card-content" className="flex flex-col gap-4">
            <p id="welcome-get-started-text" className="text-muted-foreground">{dictionary.welcome.getStarted}</p>
            <div id="welcome-action-buttons" className="flex justify-center gap-4">
                <Button asChild size="lg" id="welcome-login-button-container">
                    <Link href="/login" id="welcome-login-link">
                        <LogIn className="mr-2" /> {dictionary.welcome.loginButton}
                    </Link>
                </Button>
                <Button asChild variant="outline" size="lg" id="welcome-register-button-container">
                    <Link href="/register" id="welcome-register-link">
                        {dictionary.welcome.registerButton} <ArrowRight className="ml-2" />
                    </Link>
                </Button>
            </div>
            <div id="welcome-language-switcher-container" className="mt-8">
              <LanguageSwitcher />
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
