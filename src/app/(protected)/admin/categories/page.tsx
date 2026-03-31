"use client";

import React, { useState, useEffect } from "react";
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
import { MoreHorizontal, PlusCircle, Trash2, Edit, Loader2, Languages } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useCollection, useFirestore, useMemoFirebase, addDocumentNonBlocking, updateDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import type { Category } from "@/lib/types";
import { useLanguage } from "@/contexts/language-context";
import { translateText } from "@/ai/flows/translate-flow";

export default function CategoriesAdminPage() {
  const firestore = useFirestore();
  const categoriesRef = useMemoFirebase(() => collection(firestore, 'categories'), [firestore]);
  const { data: categories, isLoading } = useCollection<Category>(categoriesRef);
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentCategory, setCurrentCategory] = useState<Category | null>(null);
  const [nameEn, setNameEn] = useState("");
  const [nameEs, setNameEs] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);
  
  const { toast } = useToast();
  const { dictionary, language } = useLanguage();

  useEffect(() => {
    if (currentCategory) {
      setNameEn(currentCategory.nameEn || "");
      setNameEs(currentCategory.nameEs || "");
    } else {
      setNameEn("");
      setNameEs("");
    }
  }, [currentCategory, isDialogOpen]);

  const handleTranslate = async (source: 'en' | 'es', value: string) => {
    if (!value.trim()) return;
    
    const targetLang = source === 'es' ? 'en' : 'es';
    
    setIsTranslating(true);
    try {
      const result = await translateText({ text: value, targetLang });
      
      // Si la IA devolvió el mismo texto, probablemente hubo un error de cuota manejado
      if (result.translatedText === value) {
        toast({
          variant: "destructive",
          title: "Traducción limitada",
          description: "Se ha alcanzado el límite de cuota de la IA. Por favor, ingresa el nombre manualmente o intenta de nuevo más tarde.",
        });
        return;
      }

      if (targetLang === 'en') {
        setNameEn(result.translatedText);
      } else {
        setNameEs(result.translatedText);
      }
    } catch (error) {
      console.error("Translation error:", error);
      toast({
        variant: "destructive",
        title: "Error de traducción",
        description: "No se pudo realizar la traducción automática en este momento.",
      });
    } finally {
      setIsTranslating(false);
    }
  };

  const handleAddOrUpdateCategory = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-headline">{dictionary.categories.manageTitle}</h1>
          <p className="text-muted-foreground">{dictionary.categories.manageDescription}</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => openDialog(null)}>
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
            <form onSubmit={handleAddOrUpdateCategory}>
              <div className="grid gap-6 py-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="nameEs" className="font-semibold text-sm">
                    {dictionary.common.nameEs}
                  </Label>
                  <div className="relative">
                    <Input 
                      id="nameEs" 
                      value={nameEs}
                      onChange={(e) => setNameEs(e.target.value)}
                      onBlur={(e) => handleTranslate('es', e.target.value)}
                      className={`w-full ${isTranslating ? 'pr-10' : ''}`}
                      placeholder="Ej: Lácteos"
                      required 
                    />
                    {isTranslating && (
                      <div className="absolute right-3 top-2.5">
                        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="nameEn" className="font-semibold text-sm">
                    {dictionary.common.nameEn}
                  </Label>
                  <div className="relative">
                    <Input 
                      id="nameEn" 
                      value={nameEn}
                      onChange={(e) => setNameEn(e.target.value)}
                      onBlur={(e) => handleTranslate('en', e.target.value)}
                      className={`w-full ${isTranslating ? 'pr-10' : ''}`}
                      placeholder="Ex: Dairy"
                      required 
                    />
                    {isTranslating && (
                      <div className="absolute right-3 top-2.5">
                        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <DialogFooter className="mt-4">
                <DialogClose asChild>
                  <Button type="button" variant="ghost">{dictionary.common.cancel}</Button>
                </DialogClose>
                <Button type="submit" disabled={isTranslating}>{dictionary.common.saveChanges}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="border rounded-lg mt-6 bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{dictionary.common.nameEn}</TableHead>
              <TableHead>{dictionary.common.nameEs}</TableHead>
              <TableHead className="text-right">{dictionary.common.actions}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && <TableRow><TableCell colSpan={3} className="text-center py-8">{dictionary.common.loading}</TableCell></TableRow>}
            {categories && categories.map((category) => (
              <TableRow key={category.id}>
                <TableCell className="font-medium">{category.nameEn}</TableCell>
                <TableCell className="font-medium">{category.nameEs}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">{dictionary.common.openMenu}</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openDialog(category)}>
                        <Edit className="mr-2 h-4 w-4" />
                        {dictionary.common.edit}
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-red-600" onClick={() => handleDeleteCategory(category.id)}>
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
