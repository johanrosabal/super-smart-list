
"use client";

import React, { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { signOut } from 'firebase/auth';
import { useAuth as useFirebaseAuth } from '@/firebase';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  LayoutGrid,
  List,
  LogOut,
  Menu,
  Package,
  Settings,
  Shield,
  Shapes,
  User as UserIcon,
} from "lucide-react";
import Link from 'next/link';
import { Logo } from '@/components/icons';
import { Skeleton } from '@/components/ui/skeleton';
import { useLanguage } from '@/contexts/language-context';
import LanguageSwitcher from '@/components/language-switcher';
import { Badge } from '@/components/ui/badge';

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const auth = useFirebaseAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { dictionary } = useLanguage();

  console.log("User object in layout:", user);
  console.log("Loading state in layout:", loading);


  useEffect(() => {
    // If loading is finished and there's no user, redirect to login.
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [user, loading, router]);


  const handleLogout = async () => {
    await signOut(auth);
    router.push('/login');
  };

  const navLinks = [
    { href: '/dashboard', label: dictionary.layout.dashboard, icon: LayoutGrid, id: 'nav-dashboard' },
    { href: '/lists', label: dictionary.layout.myLists, icon: List, id: 'nav-lists' },
  ];

  const adminLinks = [
    { href: '/admin', label: dictionary.layout.dashboard, icon: Shield, id: 'nav-admin' },
    { href: '/admin/categories', label: dictionary.layout.categories, icon: Shapes, id: 'nav-admin-categories' },
    { href: '/admin/products', label: dictionary.layout.products, icon: Package, id: 'nav-admin-products' },
  ];

  const NavContent = () => (
    <>
      <div id="nav-header" className="flex h-16 items-center border-b px-4">
        <Link href="/dashboard" id="nav-logo-link" className="flex items-center gap-2 font-semibold">
          <Logo className="h-6 w-6" />
          <span className="font-headline">{dictionary.appName}</span>
        </Link>
      </div>
      <div id="nav-main-content" className="flex-1 overflow-auto py-2">
        <nav id="main-nav" className="grid items-start px-4 text-sm font-medium">
           {user?.role === 'ADMIN' ? (
             <>
              <p id="admin-nav-heading" className="px-3 py-2 text-xs font-semibold text-muted-foreground">{dictionary.layout.admin}</p>
              {adminLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  id={link.id}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${pathname.startsWith(link.href) && (link.href !== '/admin' || pathname === '/admin') ? 'bg-accent text-primary' : 'text-muted-foreground'}`}
                >
                  <link.icon className="h-4 w-4" />
                  {link.label}
                </Link>
              ))}
            </>
           ) : (
            <>
              <p id="general-nav-heading" className="px-3 py-2 text-xs font-semibold text-muted-foreground">{dictionary.layout.general}</p>
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  id={link.id}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary ${pathname.startsWith(link.href) ? 'bg-accent text-primary' : 'text-muted-foreground'}`}
                >
                  <link.icon className="h-4 w-4" />
                  {link.label}
                </Link>
              ))}
            </>
           )}
        </nav>
      </div>
    </>
  );
  
  if (loading) {
    return (
       <div id="loading-screen" className="flex h-screen w-screen items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Logo id="loading-logo" className="h-12 w-12 animate-pulse" />
            <p className="text-muted-foreground">Loading...</p>
          </div>
      </div>
    );
  }
  
  // This check now happens *after* the main loading check.
  // If loading is done, and there's no user, we know they need to log in.
  if (!user) {
    // router.replace('/login') is already called in useEffect.
    // We show a loading/redirecting screen to prevent a flash of content.
    return (
       <div id="redirecting-to-login-screen" className="flex h-screen w-screen items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Logo id="redirect-logo" className="h-12 w-12 animate-pulse" />
            <p className="text-muted-foreground">Redirecting to login...</p>
          </div>
      </div>
    );
  }
  
  // If we have a user and they are an ADMIN but not on an admin route, redirect them.
  if (user.role === 'ADMIN' && !pathname.startsWith('/admin')) {
     router.replace('/admin');
     // Show a redirecting screen while Next.js handles the route change.
     return (
      <div id="admin-redirecting-screen" className="flex h-screen w-full items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Shield className="h-12 w-12 animate-pulse text-primary" />
          <p className="text-muted-foreground">Redirecting to admin dashboard...</p>
        </div>
      </div>
    );
  }


  return (
    <div id="protected-layout" className="grid min-h-screen w-full lg:grid-cols-[280px_1fr]">
      <div id="desktop-sidebar" className="hidden border-r bg-card lg:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <NavContent />
        </div>
      </div>
      <div id="main-panel" className="flex flex-col">
        <header id="main-header" className="flex h-14 items-center gap-4 border-b bg-card px-6">
           <Sheet>
            <SheetTrigger asChild>
              <Button
                id="mobile-nav-trigger"
                variant="outline"
                size="icon"
                className="shrink-0 lg:hidden"
              >
                <Menu className="h-5 w-5" />
                <span className="sr-only">{dictionary.layout.toggleNav}</span>
              </Button>
            </SheetTrigger>
            <SheetContent id="mobile-nav-sheet" side="left" className="flex flex-col p-0">
               <NavContent />
            </SheetContent>
          </Sheet>
          
          <div id="header-content" className="w-full flex-1">
            {/* Can add breadcrumbs or search here */}
          </div>
          <LanguageSwitcher />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button id="user-menu-trigger" variant="ghost" size="icon" className="rounded-full">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user.avatarUrl} alt={user.displayName} />
                  <AvatarFallback>{user.email?.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <span className="sr-only">{dictionary.layout.toggleUserMenu}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent id="user-menu-content" align="end">
              <DropdownMenuLabel id="user-menu-label" className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{user.displayName || user.email}</p>
                  <p className="text-xs leading-none text-muted-foreground">
                    {user.email}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
               <DropdownMenuItem id="user-menu-role" disabled>
                 <div className="flex justify-between items-center w-full">
                    <span>Role</span>
                    <Badge variant={user.role === 'ADMIN' ? "destructive" : "secondary"}>{user.role}</Badge>
                 </div>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem id="user-menu-profile"><UserIcon className="mr-2 h-4 w-4" /> {dictionary.layout.profile}</DropdownMenuItem>
              <DropdownMenuItem id="user-menu-settings"><Settings className="mr-2 h-4 w-4" /> {dictionary.layout.settings}</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem id="user-menu-logout" onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                {dictionary.layout.logout}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </header>
        <main id="main-content-area" className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
