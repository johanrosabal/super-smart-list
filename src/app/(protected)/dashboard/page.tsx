
"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { 
  PlusCircle, 
  ShoppingBasket, 
  CheckCircle2, 
  Clock, 
  LayoutDashboard,
  ArrowRight,
  TrendingUp
} from "lucide-react";
import { collection } from "firebase/firestore";
import type { ShoppingList } from "@/lib/types";
import { useLanguage } from "@/contexts/language-context";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";

export default function Dashboard() {
  const { user, loading: isAuthLoading } = useAuth();
  const firestore = useFirestore();
  const { dictionary } = useLanguage();

  const shoppingListsQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return collection(firestore, 'users', user.uid, 'shoppingLists');
  }, [firestore, user]);

  const { data: userLists, isLoading: areListsLoading } = useCollection<ShoppingList>(shoppingListsQuery);

  const isLoading = isAuthLoading || areListsLoading;

  if (isLoading) {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-4 w-80" />
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-6 w-48" />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        </div>
      </div>
    );
  }

  // Stats calculation
  const totalLists = userLists?.length || 0;
  const allItems = userLists?.flatMap(list => list.items || []) || [];
  const activeItemsCount = allItems.filter(item => !item.isCompleted).length;
  const completedItemsCount = allItems.filter(item => item.isCompleted).length;
  const completionRate = allItems.length > 0 ? Math.round((completedItemsCount / allItems.length) * 100) : 0;

  const getCompletionStats = (list: ShoppingList) => {
    if (!list.items || list.items.length === 0) return { text: "0/0", percentage: 0 };
    const total = list.items.length;
    const completed = list.items.filter(item => item.isCompleted).length;
    return {
      text: `${completed}/${total}`,
      percentage: Math.round((completed / total) * 100)
    };
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Hero Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-primary/10 to-transparent p-6 rounded-2xl border border-primary/20 shadow-sm">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold font-headline tracking-tight">
            {dictionary.dashboard.welcome}, {user?.displayName?.split(' ')[0]}!
          </h1>
          <p className="text-muted-foreground max-w-md">
            {dictionary.dashboard.description}
          </p>
        </div>
        <Button size="lg" className="rounded-xl shadow-lg hover:shadow-xl transition-all">
          <PlusCircle className="mr-2 h-5 w-5" />
          {dictionary.dashboard.createNewList}
        </Button>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-none bg-card shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              {dictionary.dashboard.stats.totalLists}
            </CardTitle>
            <div className="h-8 w-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <ShoppingBasket className="h-4 w-4 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-headline">{totalLists}</div>
          </CardContent>
        </Card>
        <Card className="border-none bg-card shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              {dictionary.dashboard.stats.activeItems}
            </CardTitle>
            <div className="h-8 w-8 bg-amber-100 rounded-lg flex items-center justify-center">
              <Clock className="h-4 w-4 text-amber-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold font-headline">{activeItemsCount}</div>
          </CardContent>
        </Card>
        <Card className="border-none bg-card shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              {dictionary.dashboard.stats.completion}
            </CardTitle>
            <div className="h-8 w-8 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="h-4 w-4 text-green-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <div className="text-3xl font-bold font-headline">{completionRate}%</div>
            </div>
            <Progress value={completionRate} className="h-1.5 mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* Main Content Area */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <LayoutDashboard className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-bold font-headline">{dictionary.dashboard.stats.recentLists}</h2>
        </div>

        {!userLists || userLists.length === 0 ? (
          <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed bg-muted/30 border-2 rounded-3xl">
            <div className="h-20 w-20 bg-muted rounded-full flex items-center justify-center mb-6">
              <ShoppingBasket className="h-10 w-10 text-muted-foreground" />
            </div>
            <h3 className="text-2xl font-bold font-headline mb-2">{dictionary.dashboard.noListsTitle}</h3>
            <p className="text-muted-foreground mb-8 max-w-sm">{dictionary.dashboard.noListsDescription}</p>
            <Button size="lg" variant="outline" className="rounded-xl px-8">
              <PlusCircle className="mr-2 h-5 w-5" />
              {dictionary.dashboard.createAList}
            </Button>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {userLists.map((list) => {
              const stats = getCompletionStats(list);
              return (
                <Link href={`/lists/${list.id}`} key={list.id} className="group">
                  <Card className="h-full border-none shadow-sm hover:shadow-xl transition-all duration-300 rounded-2xl overflow-hidden group-hover:-translate-y-1">
                    <div className="h-2 bg-primary/20 group-hover:bg-primary transition-colors" />
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <CardTitle className="font-headline text-lg group-hover:text-primary transition-colors">
                            {list.name}
                          </CardTitle>
                          <CardDescription className="line-clamp-1">{list.description}</CardDescription>
                        </div>
                        <CheckCircle2 className={`h-6 w-6 ${stats.percentage === 100 ? 'text-green-500' : 'text-muted-foreground/30'}`} />
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {new Date(list.createdAt).toLocaleDateString()}
                        </span>
                        <span className="font-medium text-foreground">
                          {stats.text} {dictionary.dashboard.items}
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-xs font-medium">
                          <span>{dictionary.dashboard.completed}</span>
                          <span>{stats.percentage}%</span>
                        </div>
                        <Progress value={stats.percentage} className="h-2" />
                      </div>
                      <div className="pt-2 flex justify-end">
                        <span className="text-primary text-xs font-bold uppercase tracking-widest flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          View Details <ArrowRight className="h-3 w-3" />
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
