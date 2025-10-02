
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
import { Eye, EyeOff } from 'lucide-react';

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
  const [showPassword, setShowPassword] = useState(false);


  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsRegistering(true);
    try {
      await signup({
        firstName,
        lastName,
        secondLastName,
        phoneNumber,
        birthDate,
        email,
        password,
      });
      router.push('/dashboard');
    } catch (error) {
      toast({
        variant: "destructive",
        title: dictionary.register.registrationFailedTitle,
        description: dictionary.register.registrationFailedDescription,
      });
      setIsRegistering(false);
    }
  };

  return (
    <Card id="register-card" className="w-full max-w-sm">
      <form id="register-form" onSubmit={handleRegister}>
        <CardHeader id="register-card-header" className="text-center">
          <div id="register-logo-container" className="flex justify-center items-center gap-2 mb-4">
            <Logo id="register-logo" className="h-8 w-8 text-primary" />
            <h1 id="register-app-name" className="text-2xl font-headline font-bold">{dictionary.appName}</h1>
          </div>
          <CardTitle id="register-title" className="font-headline text-2xl">{dictionary.register.title}</CardTitle>
          <CardDescription id="register-description">{dictionary.register.description}</CardDescription>
        </CardHeader>
        <CardContent id="register-card-content" className="grid gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div id="firstName-field-group" className="grid gap-2">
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
            <div id="lastName-field-group" className="grid gap-2">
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
          <div id="secondLastName-field-group" className="grid gap-2">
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
          <div id="phoneNumber-field-group" className="grid gap-2">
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
          <div id="birthDate-field-group" className="grid gap-2">
            <Label htmlFor="birthDate">{dictionary.register.birthDateLabel}</Label>
            <Input
              id="birthDate"
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              disabled={isRegistering}
            />
          </div>
          <div id="email-field-group-register" className="grid gap-2">
            <Label htmlFor="email-register">{dictionary.register.emailLabel}</Label>
            <Input
              id="email-register"
              type="email"
              placeholder="m@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isRegistering}
            />
          </div>
          <div id="password-field-group-register" className="grid gap-2 relative">
            <Label htmlFor="password-register">{dictionary.register.passwordLabel}</Label>
            <Input
              id="password-register"
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isRegistering}
               className="pr-10"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-1 top-7 h-7 w-7 text-muted-foreground"
              onClick={() => setShowPassword(!showPassword)}
              disabled={isRegistering}
              id="toggle-password-visibility-register"
            >
              {showPassword ? <EyeOff /> : <Eye />}
              <span className="sr-only">Toggle password visibility</span>
            </Button>
          </div>
        </CardContent>
        <CardFooter id="register-card-footer" className="flex flex-col gap-4">
          <Button id="register-button" type="submit" className="w-full" disabled={isRegistering}>
            {isRegistering ? dictionary.register.creatingAccountButton : dictionary.register.createAccountButton}
          </Button>
           <div id="login-link-container" className="mt-4 text-center text-sm">
            {dictionary.register.alreadyHaveAccount}{" "}
            <Link href="/login" id="login-link" className="underline">
              {dictionary.register.loginLink}
            </Link>
          </div>
          <div id="language-switcher-container-register" className="mt-4">
             <LanguageSwitcher />
          </div>
        </CardFooter>
      </form>
    </Card>
  );
}
