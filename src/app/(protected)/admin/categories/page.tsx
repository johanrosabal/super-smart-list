"use client";

import React, { useState } from "react";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, PlusCircle, Trash2, Edit } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useCollection, useFirestore, useMemoFirebase, addDocumentNonBlocking, updateDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import type { Category } from "@/lib/types";
import { useLanguage } from "@/contexts/language-context";

export default function CategoriesAdminPage() {
  const firestore = useFirestore();
  const categoriesRef = useMemoFirebase(() => collection(firestore, 'categories'), [firestore]);
  const { data: categories, isLoading } = useCollection<Category>(categoriesRef);
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentCategory, setCurrentCategory] = useState<Category | null>(null);
  const { toast } = useToast();
  const { dictionary, language } = useLanguage();

  const handleAddOrUpdateCategory = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const nameEn = formData.get("nameEn") as string;
    const nameEs = formData.get("nameEs") as string;
    
    const categoryData = { nameEn, nameEs };
    const displayName = language === 'en' ? nameEn : nameEs;

    if (currentCategory && currentCategory.id) {
      const categoryDocRef = doc(firestore, 'categories', currentCategory.id);
      updateDocumentNonBlocking(categoryDocRef, categoryData);
      toast({ title: dictionary.categories.categoryUpdatedTitle, description: `"${displayName}" ${dictionary.categories.categoryUpdatedDescription}` });
    } else {
      addDocumentNonBlocking(collection(firestore, 'categories'), categoryData);
      toast({ title: dictionary.categories.categoryAddedTitle, description: `"${displayName}" ${dictionary.categories.categoryAddedDescription}` });
    }
    
    setIsDialogOpen(false);
    setCurrentCategory(null);
  };

  const handleDeleteCategory = (id: string) => {
    const categoryDocRef = doc(firestore, 'categories', id);
    deleteDocumentNonBlocking(categoryDocRef);
    toast({ title: dictionary.categories.categoryDeletedTitle, description: dictionary.categories.categoryDeletedDescription });
  };

  const openDialog = (category: Category | null) => {
    setCurrentCategory(category);
    setIsDialogOpen(true);
  }

  return (
    <>
      <div id="categories-header" className="flex items-center justify-between">
        <div id="categories-title-section">
          <h1 id="categories-title" className="text-3xl font-bold font-headline">{dictionary.categories.manageTitle}</h1>
          <p id="categories-description" className="text-muted-foreground">{dictionary.categories.manageDescription}</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button id="add-category-button" onClick={() => openDialog(null)}>
              <PlusCircle className="mr-2 h-4 w-4" />
              {dictionary.categories.addCategoryButton}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="font-headline">{currentCategory ? dictionary.categories.editCategoryTitle : dictionary.categories.addCategoryTitle}</DialogTitle>
              <DialogDescription>
                {currentCategory ? dictionary.categories.editCategoryDescription : dictionary.categories.addCategoryDescription}
              </DialogDescription>
            </DialogHeader>
            <form id="category-form" onSubmit={handleAddOrUpdateCategory}>
              <div id="category-form-fields" className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="nameEn" className="text-right">
                    {dictionary.common.nameEn}
                  </Label>
                  <Input id="nameEn" name="nameEn" defaultValue={currentCategory?.nameEn || ''} className="col-span-3" required />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="nameEs" className="text-right">
                    {dictionary.common.nameEs}
                  </Label>
                  <Input id="nameEs" name="nameEs" defaultValue={currentCategory?.nameEs || ''} className="col-span-3" required />
                </div>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button id="cancel-category-button" type="button" variant="secondary">{dictionary.common.cancel}</Button>
                </DialogClose>
                <Button id="save-category-button" type="submit">{dictionary.common.saveChanges}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div id="categories-table-container" className="border rounded-lg mt-6">
        <Table id="categories-table">
          <TableHeader id="categories-table-header">
            <TableRow id="categories-table-header-row">
              <TableHead id="category-name-en-header">{dictionary.common.nameEn}</TableHead>
              <TableHead id="category-name-es-header">{dictionary.common.nameEs}</TableHead>
              <TableHead id="category-actions-header" className="text-right">{dictionary.common.actions}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody id="categories-table-body">
            {isLoading && <TableRow><TableCell colSpan={3} className="text-center">{dictionary.common.loading}</TableCell></TableRow>}
            {categories && categories.map((category) => (
              <TableRow id={`category-row-${category.id}`} key={category.id}>
                <TableCell className="font-medium">{category.nameEn}</TableCell>
                <TableCell className="font-medium">{category.nameEs}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button id={`category-actions-button-${category.id}`} variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">{dictionary.common.openMenu}</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent id={`category-actions-content-${category.id}`} align="end">
                      <DropdownMenuItem id={`edit-category-item-${category.id}`} onClick={() => openDialog(category)}>
                        <Edit className="mr-2 h-4 w-4" />
                        {dictionary.common.edit}
                      </DropdownMenuItem>
                      <DropdownMenuItem id={`delete-category-item-${category.id}`} className="text-red-600" onClick={() => handleDeleteCategory(category.id)}>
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
