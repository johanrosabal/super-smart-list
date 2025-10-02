"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { shoppingLists } from "@/lib/data";
import { PlusCircle, ShoppingBasket } from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  const userLists = shoppingLists.filter(list => list.ownerId === user?.id);

  const getCompletionStats = (list: typeof userLists[0]) => {
    const total = list.items.length;
    if (total === 0) return "0/0";
    const completed = list.items.filter(item => item.isCompleted).length;
    return `${completed}/${total}`;
  };

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-headline">Welcome back, {user?.name.split(' ')[0]}!</h1>
          <p className="text-muted-foreground">Here's a look at your shopping lists.</p>
        </div>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Create New List
        </Button>
      </div>

      {userLists.length > 0 ? (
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
                    <p>Created: {new Date(list.createdAt).toLocaleDateString()}</p>
                    <p>Items: {getCompletionStats(list)} completed</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <Card className="flex flex-col items-center justify-center p-10 text-center border-dashed">
          <ShoppingBasket className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold font-headline">No lists yet!</h3>
          <p className="text-muted-foreground mb-4">Get started by creating your first shopping list.</p>
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Create a List
          </Button>
        </Card>
      )}
    </>
  );
}
