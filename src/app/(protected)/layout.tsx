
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
} from "@/sheet"; // Assuming ShadCN sheet path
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
  UserCog,
} from "lucide-react";
import Link from 'next/link';
import { Logo } from '@/components/icons';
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

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace('/login');
      return;
    }

    // Redirect admins to the admin dashboard safely
    if (user.role === 'ADMIN' && !pathname.startsWith('/admin')) {
      router.replace('/admin');
    }
  }, [user, loading, router, pathname]);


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
    { href: '/admin/users', label: dictionary.layout.users, icon: UserCog, id: 'nav-admin-users' },
    { href: '/admin/categories', label: dictionary.layout.categories, icon: Shapes, id: 'nav-admin-categories' },
    { href: '/admin/products', label: dictionary.layout.products, icon: Package, id: 'nav-admin-products' },
  ];

  const NavContent = () => (
    <div className="flex flex-col h-full">
      <div id="nav-header" className="flex h-16 items-center border-b px-6 bg-card/50 backdrop-blur-sm">
        <Link href="/dashboard" id="nav-logo-link" className="flex items-center gap-3 font-semibold group">
          <div className="bg-primary/10 p-2 rounded-xl group-hover:scale-110 transition-transform">
            <Logo className="h-6 w-6 text-primary" />
          </div>
          <span className="font-headline text-lg tracking-tight">{dictionary.appName}</span>
        </Link>
      </div>
      <div id="nav-main-content" className="flex-1 overflow-auto py-6">
        <nav id="main-nav" className="grid items-start px-4 gap-2">
           {user?.role === 'ADMIN' ? (
             <>
              <p id="admin-nav-heading" className="px-4 py-2 text-[10px] uppercase font-bold text-muted-foreground/60 tracking-widest">{dictionary.layout.admin}</p>
              {adminLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  id={link.id}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-all duration-200 hover:bg-accent/50 group ${pathname.startsWith(link.href) && (link.href !== '/admin' || pathname === '/admin') ? 'bg-primary/10 text-primary font-bold shadow-sm' : 'text-muted-foreground'}`}
                >
                  <link.icon className={`h-4 w-4 transition-transform group-hover:scale-110 ${pathname.startsWith(link.href) && (link.href !== '/admin' || pathname === '/admin') ? 'text-primary' : 'text-muted-foreground'}`} />
                  {link.label}
                </Link>
              ))}
            </>
           ) : (
            <>
              <p id="general-nav-heading" className="px-4 py-2 text-[10px] uppercase font-bold text-muted-foreground/60 tracking-widest">{dictionary.layout.general}</p>
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  id={link.id}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-all duration-200 hover:bg-accent/50 group ${pathname.startsWith(link.href) ? 'bg-primary/10 text-primary font-bold shadow-sm' : 'text-muted-foreground'}`}
                >
                  <link.icon className={`h-4 w-4 transition-transform group-hover:scale-110 ${pathname.startsWith(link.href) ? 'text-primary' : 'text-muted-foreground'}`} />
                  {link.label}
                </Link>
              ))}
            </>
           )}
        </nav>
      </div>
      <div className="p-4 border-t bg-card/50">
        <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl" onClick={handleLogout}>
          <LogOut className="mr-3 h-4 w-4" />
          {dictionary.layout.logout}
        </Button>
      </div>
    </div>
  );
  
  if (loading) {
    return (
       <div id="loading-screen" className="flex h-screen w-screen items-center justify-center bg-background">
          <div className="flex flex-col items-center gap-6">
            <div className="relative">
              <div className="absolute inset-0 rounded-full border-4 border-primary/20 animate-ping" />
              <Logo id="loading-logo" className="h-16 w-16 text-primary relative z-10" />
            </div>
            <p className="text-muted-foreground font-medium animate-pulse">{dictionary.common.loading}</p>
          </div>
      </div>
    );
  }
  
  if (!user) return null;
  
  if (user.role === 'ADMIN' && !pathname.startsWith('/admin')) {
     return (
      <div id="admin-redirecting-screen" className="flex h-screen w-full items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Shield className="h-16 w-16 animate-pulse text-primary" />
          <p className="text-muted-foreground font-medium tracking-wide">Redirecting to Admin Panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div id="protected-layout" className="grid min-h-screen w-full lg:grid-cols-[280px_1fr] bg-[#fdfdfd]">
      {/* Desktop Sidebar */}
      <aside id="desktop-sidebar" className="hidden border-r bg-card/80 backdrop-blur-md lg:block sticky top-0 h-screen shadow-sm">
        <NavContent />
      </aside>

      <div id="main-panel" className="flex flex-col min-h-screen">
        <header id="main-header" className="flex h-16 items-center gap-4 border-b bg-card/80 backdrop-blur-md px-6 sticky top-0 z-50">
           {/* Mobile Trigger */}
           <Sheet>
            <SheetTrigger asChild>
              <Button
                id="mobile-nav-trigger"
                variant="ghost"
                size="icon"
                className="shrink-0 lg:hidden hover:bg-accent rounded-xl"
              >
                <Menu className="h-5 w-5" />
                <span className="sr-only">{dictionary.layout.toggleNav}</span>
              </Button>
            </SheetTrigger>
            <SheetContent id="mobile-nav-sheet" side="left" className="p-0 border-none w-[300px]">
               <NavContent />
            </SheetContent>
          </Sheet>
          
          <div id="header-content" className="w-full flex-1" />
          
          <div className="flex items-center gap-4">
            <LanguageSwitcher />
            <div className="h-6 w-px bg-border mx-1 hidden sm:block" />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button id="user-menu-trigger" variant="ghost" size="icon" className="rounded-xl overflow-hidden hover:bg-accent ring-2 ring-primary/20 p-0.5">
                  <Avatar className="h-8 w-8 rounded-lg">
                    <AvatarImage src={user.avatarUrl} alt={user.displayName} />
                    <AvatarFallback className="rounded-lg bg-primary/10 text-primary font-bold">
                      {user.email?.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent id="user-menu-content" align="end" className="w-56 rounded-xl border-none shadow-xl">
                <DropdownMenuLabel id="user-menu-label" className="font-normal p-4">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-bold leading-none font-headline">{user.displayName || user.email}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <div className="p-2">
                  <DropdownMenuItem className="rounded-lg gap-3 py-2">
                    <UserIcon className="h-4 w-4" /> <span>{dictionary.layout.profile}</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem className="rounded-lg gap-3 py-2">
                    <Settings className="h-4 w-4" /> <span>{dictionary.layout.settings}</span>
                  </DropdownMenuItem>
                </div>
                <DropdownMenuSeparator />
                <div className="p-2">
                  <DropdownMenuItem id="user-menu-logout" onClick={handleLogout} className="rounded-lg gap-3 py-2 text-destructive focus:bg-destructive/10 focus:text-destructive">
                    <LogOut className="h-4 w-4" />
                    <span>{dictionary.layout.logout}</span>
                  </DropdownMenuItem>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main id="main-content-area" className="flex-1 p-6 md:p-10 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
