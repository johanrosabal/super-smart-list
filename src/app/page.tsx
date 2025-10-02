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
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md text-center shadow-2xl">
        <CardHeader className="items-center pb-4">
          <Logo className="h-16 w-16 text-primary mb-4" />
          <CardTitle className="text-4xl font-headline font-bold">
            {dictionary.welcome.title}
          </CardTitle>
          <CardDescription className="text-lg text-muted-foreground pt-2">
            {dictionary.welcome.description}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
            <p className="text-muted-foreground">{dictionary.welcome.getStarted}</p>
            <div className="flex justify-center gap-4">
                <Button asChild size="lg">
                    <Link href="/login">
                        <LogIn className="mr-2" /> {dictionary.welcome.loginButton}
                    </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                    <Link href="/register">
                        {dictionary.welcome.registerButton} <ArrowRight className="ml-2" />
                    </Link>
                </Button>
            </div>
            <div className="mt-8">
              <LanguageSwitcher />
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
