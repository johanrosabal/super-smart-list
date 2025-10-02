"use client";

import Link from "next/link";
import { useUser, useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PlusCircle, ShoppingBasket } from "lucide-react";
import { collection, query, where } from "firebase/firestore";
import { ShoppingList } from "@/lib/types";
import { useLanguage } from "@/contexts/language-context";

export default function Dashboard() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { dictionary } = useLanguage();

  const shoppingListsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(collection(firestore, 'shoppingLists'), where('ownerId', '==', user.uid));
  }, [firestore, user]);

  const { data: userLists, isLoading } = useCollection<ShoppingList>(shoppingListsQuery);

  const getCompletionStats = (list: ShoppingList) => {
    if (!list.items || list.items.length === 0) return "0/0";
    const total = list.items.length;
    const completed = list.items.filter(item => item.isCompleted).length;
    return `${completed}/${total}`;
  };

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
           {/* @ts-ignore */}
          <h1 className="text-3xl font-bold font-headline">{dictionary.dashboard.welcome}, {user?.displayName?.split(' ')[0]}!</h1>
          <p className="text-muted-foreground">{dictionary.dashboard.description}</p>
        </div>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          {dictionary.dashboard.createNewList}
        </Button>
      </div>

      {isLoading && <p>{dictionary.dashboard.loadingLists}</p>}

      {!isLoading && userLists && userLists.length > 0 ? (
         <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {userLists.map((list) => (
            <Link href={`/lists/${list.id}`} key={list.id}>
              <Card className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="font-headline">{list.name}</CardTitle>
                      <CardDescription>{list.description}</CardDescription>
                    </div>
                     <ShoppingBasket className="h-6 w-6 text-muted-foreground"/>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-muted-foreground">
                    <p>{dictionary.dashboard.created}: {new Date(list.createdAt).toLocaleDateString()}</p>
                    <p>{dictionary.dashboard.items}: {getCompletionStats(list)} {dictionary.dashboard.completed}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        !isLoading && (
          <Card className="flex flex-col items-center justify-center p-10 text-center border-dashed">
            <ShoppingBasket className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold font-headline">{dictionary.dashboard.noListsTitle}</h3>
            <p className="text-muted-foreground mb-4">{dictionary.dashboard.noListsDescription}</p>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              {dictionary.dashboard.createAList}
            </Button>
          </Card>
        )
      )}
    </>
  );
}
