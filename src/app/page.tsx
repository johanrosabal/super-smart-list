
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

export default function WelcomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md text-center shadow-2xl">
        <CardHeader className="items-center pb-4">
          <Logo className="h-16 w-16 text-primary mb-4" />
          <CardTitle className="text-4xl font-headline font-bold">
            Welcome to Super Smart List
          </CardTitle>
          <CardDescription className="text-lg text-muted-foreground pt-2">
            Your intelligent shopping companion. Create, manage, and optimize your shopping lists with ease.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
            <p className="text-muted-foreground">Get started by logging in or creating a new account.</p>
            <div className="flex justify-center gap-4">
                <Button asChild size="lg">
                    <Link href="/login">
                        <LogIn className="mr-2" /> Login
                    </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                    <Link href="/register">
                        Register <ArrowRight className="ml-2" />
                    </Link>
                </Button>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
