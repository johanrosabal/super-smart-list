"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
import { PlusCircle, ShoppingBasket, Shield } from "lucide-react";
import { collection } from "firebase/firestore";
import { ShoppingList } from "@/lib/types";
import { useLanguage } from "@/contexts/language-context";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { user, loading } = useAuth();
  const firestore = useFirestore();
  const { dictionary } = useLanguage();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user?.role === 'ADMIN') {
      router.replace('/admin');
    }
  }, [user, loading, router]);

  const shoppingListsQuery = useMemoFirebase(() => {
    if (!user || !firestore || user.role === 'ADMIN') return null;
    return collection(firestore, 'users', user.uid, 'shoppingLists');
  }, [firestore, user]);

  const { data: userLists, isLoading: areListsLoading } = useCollection<ShoppingList>(shoppingListsQuery);

  const isLoading = loading || areListsLoading;

  if (isLoading && user?.role !== 'ADMIN') {
    return (
      <>
        <div id="dashboard-skeleton-header" className="flex items-center justify-between">
            <div className="space-y-2">
                <Skeleton id="dashboard-skeleton-title" className="h-8 w-64" />
                <Skeleton id="dashboard-skeleton-description" className="h-4 w-80" />
            </div>
            <Skeleton id="dashboard-skeleton-button" className="h-10 w-40" />
        </div>
        <div id="dashboard-skeleton-grid" className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mt-8">
            <Card id="dashboard-skeleton-card-1">
                <CardHeader>
                    <Skeleton className="h-6 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent>
                     <div className="space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                    </div>
                </CardContent>
            </Card>
             <Card id="dashboard-skeleton-card-2">
                <CardHeader>
                    <Skeleton className="h-6 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent>
                     <div className="space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                    </div>
                </CardContent>
            </Card>
        </div>
      </>
    )
  }

  if (user?.role === 'ADMIN') {
    return (
      <div id="admin-redirecting-screen" className="flex h-full w-full items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Shield className="h-12 w-12 animate-pulse text-primary" />
          <p className="text-muted-foreground">Redirecting to admin dashboard...</p>
        </div>
      </div>
    );
  }


  const getCompletionStats = (list: ShoppingList) => {
    if (!list.items || list.items.length === 0) return "0/0";
    const total = list.items.length;
    const completed = list.items.filter(item => item.isCompleted).length;
    return `${completed}/${total}`;
  };

  return (
    <>
      <div id="dashboard-header" className="flex items-center justify-between">
        <div id="dashboard-welcome-section">
          <h1 id="dashboard-welcome-title" className="text-3xl font-bold font-headline">{dictionary.dashboard.welcome}, {user?.displayName?.split(' ')[0]}!</h1>
          <p id="dashboard-description" className="text-muted-foreground">{dictionary.dashboard.description}</p>
        </div>
        <Button id="create-new-list-button">
          <PlusCircle className="mr-2 h-4 w-4" />
          {dictionary.dashboard.createNewList}
        </Button>
      </div>

      {!userLists || userLists.length === 0 ? (
        <Card id="no-lists-card" className="flex flex-col items-center justify-center p-10 text-center border-dashed mt-8">
          <ShoppingBasket className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 id="no-lists-title" className="text-xl font-semibold font-headline">{dictionary.dashboard.noListsTitle}</h3>
          <p id="no-lists-description" className="text-muted-foreground mb-4">{dictionary.dashboard.noListsDescription}</p>
          <Button id="create-a-list-button-empty">
            <PlusCircle className="mr-2 h-4 w-4" />
            {dictionary.dashboard.createAList}
          </Button>
        </Card>
      ) : (
         <div id="shopping-lists-grid" className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mt-8">
          {userLists.map((list) => (
            <Link href={`/lists/${list.id}`} key={list.id} id={`list-link-${list.id}`}>
              <Card className="hover:shadow-md transition-shadow" id={`list-card-${list.id}`}>
                <CardHeader id={`list-card-header-${list.id}`}>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="font-headline" id={`list-card-title-${list.id}`}>{list.name}</CardTitle>
                      <CardDescription id={`list-card-description-${list.id}`}>{list.description}</CardDescription>
                    </div>
                     <ShoppingBasket className="h-6 w-6 text-muted-foreground"/>
                  </div>
                </CardHeader>
                <CardContent id={`list-card-content-${list.id}`}>
                  <div className="text-sm text-muted-foreground">
                    <p id={`list-created-at-${list.id}`}>{dictionary.dashboard.created}: {new Date(list.createdAt).toLocaleDateString()}</p>
                    <p id={`list-completion-stats-${list.id}`}>{dictionary.dashboard.items}: {getCompletionStats(list)} {dictionary.dashboard.completed}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
