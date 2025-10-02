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

export default function RegisterPage() {
  const router = useRouter();
  const { signup } = useAuth();
  const { toast } = useToast();
  const { dictionary } = useLanguage();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [secondLastName, setSecondLastName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsRegistering(true);
    const success = await signup({
      firstName,
      lastName,
      secondLastName,
      phoneNumber,
      birthDate,
      email,
      password,
    });
    if (success) {
      router.push('/dashboard');
    } else {
      toast({
        variant: "destructive",
        title: dictionary.register.registrationFailedTitle,
        description: dictionary.register.registrationFailedDescription,
      });
    }
    setIsRegistering(false);
  };

  return (
    <Card className="w-full max-w-sm">
      <form onSubmit={handleRegister}>
        <CardHeader className="text-center">
          <div className="flex justify-center items-center gap-2 mb-4">
            <Logo className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-headline font-bold">{dictionary.appName}</h1>
          </div>
          <CardTitle className="font-headline text-2xl">{dictionary.register.title}</CardTitle>
          <CardDescription>{dictionary.register.description}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="firstName">{dictionary.register.firstNameLabel}</Label>
              <Input
                id="firstName"
                type="text"
                placeholder="John"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                disabled={isRegistering}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="lastName">{dictionary.register.lastNameLabel}</Label>
              <Input
                id="lastName"
                type="text"
                placeholder="Doe"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                disabled={isRegistering}
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="secondLastName">{dictionary.register.secondLastNameLabel}</Label>
            <Input
              id="secondLastName"
              type="text"
              placeholder="Smith"
              value={secondLastName}
              onChange={(e) => setSecondLastName(e.target.value)}
              disabled={isRegistering}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="phoneNumber">{dictionary.register.phoneNumberLabel}</Label>
            <Input
              id="phoneNumber"
              type="tel"
              placeholder="123-456-7890"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              disabled={isRegistering}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="birthDate">{dictionary.register.birthDateLabel}</Label>
            <Input
              id="birthDate"
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              disabled={isRegistering}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">{dictionary.register.emailLabel}</Label>
            <Input
              id="email"
              type="email"
              placeholder="m@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isRegistering}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">{dictionary.register.passwordLabel}</Label>
            <Input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isRegistering}
            />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <Button type="submit" className="w-full" disabled={isRegistering}>
            {isRegistering ? dictionary.register.creatingAccountButton : dictionary.register.createAccountButton}
          </Button>
           <div className="mt-4 text-center text-sm">
            {dictionary.register.alreadyHaveAccount}{" "}
            <Link href="/login" className="underline">
              {dictionary.register.loginLink}
            </Link>
          </div>
          <div className="mt-4">
             <LanguageSwitcher />
          </div>
        </CardFooter>
      </form>
    </Card>
  );
}
