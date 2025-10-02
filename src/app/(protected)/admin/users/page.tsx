
"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import { deleteDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { collection, doc } from "firebase/firestore";
import type { User } from "@/lib/types";
import { useLanguage } from "@/contexts/language-context";
import { Badge } from "@/components/ui/badge";

export default function UsersAdminPage() {
  const firestore = useFirestore();
  const usersRef = useMemoFirebase(() => collection(firestore, 'users'), [firestore]);
  const { data: users, isLoading } = useCollection<User>(usersRef);
  
  const { toast } = useToast();
  const { dictionary } = useLanguage();

  const handleDeleteUser = (user: User) => {
    if (!user.id) return;
    const userDocRef = doc(firestore, 'users', user.id);
    deleteDocumentNonBlocking(userDocRef);
    toast({ 
      title: dictionary.users.userDeletedTitle, 
      description: `${user.firstName} ${user.lastName} ${dictionary.users.userDeletedDescription}` 
    });
  };

  return (
    <>
      <div id="users-header" className="flex items-center justify-between">
        <div id="users-title-section">
          <h1 id="users-title" className="text-3xl font-bold font-headline">{dictionary.users.manageTitle}</h1>
          <p id="users-description" className="text-muted-foreground">{dictionary.users.manageDescription}</p>
        </div>
      </div>

      <div id="users-table-container" className="border rounded-lg mt-6">
        <Table id="users-table">
          <TableHeader id="users-table-header">
            <TableRow id="users-table-header-row">
              <TableHead id="user-name-header">{dictionary.users.nameHeader}</TableHead>
              <TableHead id="user-email-header">{dictionary.users.emailHeader}</TableHead>
              <TableHead id="user-role-header">{dictionary.users.roleHeader}</TableHead>
              <TableHead id="user-actions-header" className="text-right">{dictionary.common.actions}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody id="users-table-body">
            {isLoading && <TableRow><TableCell colSpan={4}>{dictionary.common.loading}</TableCell></TableRow>}
            {users && users.map((user) => (
              <TableRow id={`user-row-${user.id}`} key={user.id}>
                <TableCell className="font-medium">{`${user.firstName} ${user.lastName}`}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  <Badge variant={user.role === 'ADMIN' ? 'destructive' : 'secondary'}>
                    {user.role}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button id={`user-actions-button-${user.id}`} variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">{dictionary.common.openMenu}</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent id={`user-actions-content-${user.id}`} align="end">
                      <DropdownMenuItem 
                        id={`delete-user-item-${user.id}`} 
                        className="text-red-600" 
                        onClick={() => handleDeleteUser(user)}
                        disabled={user.role === 'ADMIN'} // Optional: Prevent deleting other admins
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        {dictionary.common.delete}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
