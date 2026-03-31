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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, PlusCircle, Trash2, Edit, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useCollection, useFirestore, useMemoFirebase, addDocumentNonBlocking, updateDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import type { Product, Category } from "@/lib/types";
import { useLanguage } from "@/contexts/language-context";
import { translateText } from "@/ai/flows/translate-flow";

export default function ProductsAdminPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const { dictionary, language } = useLanguage();

  const productsRef = useMemoFirebase(() => collection(firestore, 'products'), [firestore]);
  const { data: products, isLoading: productsLoading } = useCollection<Product>(productsRef);

  const categoriesRef = useMemoFirebase(() => collection(firestore, 'categories'), [firestore]);
  const { data: categories, isLoading: categoriesLoading } = useCollection<Category>(categoriesRef);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<Product | null>(null);
  
  const [nameEn, setNameEn] = useState("");
  const [nameEs, setNameEs] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [price, setPrice] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);

  useEffect(() => {
    if (currentProduct) {
      setNameEn(currentProduct.nameEn || "");
      setNameEs(currentProduct.nameEs || "");
      setCategoryId(currentProduct.categoryId || "");
      setPrice(formatCurrency(currentProduct.price?.toString() || "0"));
    } else {
      setNameEn("");
      setNameEs("");
      setCategoryId("");
      setPrice("");
    }
  }, [currentProduct, isDialogOpen]);

  const formatCurrency = (value: string) => {
    const numericValue = value.replace(/[^0-9.]/g, "");
    if (!numericValue) return "";
    const number = parseFloat(numericValue);
    if (isNaN(number)) return "";
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(number);
  };

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9.]/g, "");
    setPrice(value);
  };

  const handlePriceBlur = () => {
    setPrice(formatCurrency(price));
  };

  const handleTranslate = async (source: 'en' | 'es', value: string) => {
    if (!value.trim()) return;
    
    const targetLang = source === 'es' ? 'en' : 'es';
    
    setIsTranslating(true);
    try {
      const result = await translateText({ text: value, targetLang });
      
      // Manejo de error de cuota si el texto devuelto es el mismo
      if (result.translatedText === value) {
        toast({
          variant: "destructive",
          title: "Traducción limitada",
          description: "Se ha alcanzado el límite de cuota de la IA. Por favor, ingresa el nombre manualmente.",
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
        description: "No se pudo realizar la traducción automática.",
      });
    } finally {
      setIsTranslating(false);
    }
  };

  const handleAddOrUpdateProduct = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    const numericPrice = parseFloat(price.replace(/,/g, "")) || 0;
    const displayName = language === 'en' ? nameEn : nameEs;

    const productData = {
      nameEn,
      nameEs,
      categoryId,
      price: numericPrice,
    };

    if (currentProduct && currentProduct.id) {
      const productDocRef = doc(firestore, 'products', currentProduct.id);
      updateDocumentNonBlocking(productDocRef, productData);
      toast({ title: dictionary.products.productUpdatedTitle, description: `"${displayName}" ${dictionary.products.productUpdatedDescription}` });
    } else {
      addDocumentNonBlocking(collection(firestore, 'products'), productData);
      toast({ title: dictionary.products.productAddedTitle, description: `"${displayName}" ${dictionary.products.productAddedDescription}` });
    }

    setIsDialogOpen(false);
    setCurrentProduct(null);
  };

  const handleDeleteProduct = (id: string) => {
    const productDocRef = doc(firestore, 'products', id);
    deleteDocumentNonBlocking(productDocRef);
    toast({ title: dictionary.products.productDeletedTitle, description: dictionary.products.productDeletedDescription });
  };

  const openDialog = (product: Product | null) => {
    setCurrentProduct(product);
    setIsDialogOpen(true);
  };

  const getCategoryName = (cid: string) => {
    const cat = categories?.find(c => c.id === cid);
    if (!cat) return "---";
    return language === 'en' ? cat.nameEn : cat.nameEs;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-headline">{dictionary.products.manageTitle}</h1>
          <p className="text-muted-foreground">{dictionary.products.manageDescription}</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => openDialog(null)} disabled={!categories || categories.length === 0}>
              <PlusCircle className="mr-2 h-4 w-4" />
              {dictionary.products.addProductButton}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="font-headline">{currentProduct ? dictionary.products.editProductTitle : dictionary.products.addProductTitle}</DialogTitle>
              <DialogDescription>
                {currentProduct ? dictionary.products.editProductDescription : dictionary.products.addProductDescription}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddOrUpdateProduct}>
              <div className="grid gap-4 py-4">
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
                      placeholder="Ej: Leche Entera"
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
                      placeholder="Ex: Whole Milk"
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
                  <Label htmlFor="categoryId" className="font-semibold text-sm">
                    {dictionary.products.categoryLabel}
                  </Label>
                  <Select value={categoryId} onValueChange={setCategoryId} required>
                    <SelectTrigger>
                      <SelectValue placeholder={dictionary.products.categoryLabel} />
                    </SelectTrigger>
                    <SelectContent>
                      {categories?.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {language === 'en' ? category.nameEn : category.nameEs}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="price" className="font-semibold text-sm">
                    {dictionary.products.priceLabel}
                  </Label>
                  <Input 
                    id="price" 
                    type="text"
                    inputMode="decimal"
                    value={price}
                    onChange={handlePriceChange}
                    onBlur={handlePriceBlur}
                    placeholder="0.00"
                    required 
                  />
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

      {!categories || categories.length === 0 ? (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 text-yellow-700 p-4 rounded-r-md" role="alert">
          <p className="font-bold">Aviso</p>
          <p>{dictionary.products.noCategoriesWarning}</p>
        </div>
      ) : null}

      <div className="border rounded-lg bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{dictionary.common.nameEn}</TableHead>
              <TableHead>{dictionary.common.nameEs}</TableHead>
              <TableHead>{dictionary.products.categoryHeader}</TableHead>
              <TableHead>{dictionary.products.priceHeader}</TableHead>
              <TableHead className="text-right">{dictionary.common.actions}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(productsLoading || categoriesLoading) && <TableRow><TableCell colSpan={5} className="text-center py-8">{dictionary.common.loading}</TableCell></TableRow>}
            {!productsLoading && products && products.length === 0 && (
                <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No hay productos registrados.</TableCell></TableRow>
            )}
            {products && products.map((product) => (
              <TableRow key={product.id}>
                <TableCell className="font-medium">{product.nameEn}</TableCell>
                <TableCell className="font-medium">{product.nameEs}</TableCell>
                <TableCell>{getCategoryName(product.categoryId)}</TableCell>
                <TableCell>${new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(product.price)}</TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">{dictionary.common.openMenu}</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openDialog(product)}>
                        <Edit className="mr-2 h-4 w-4" />
                        {dictionary.common.edit}
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-red-600" onClick={() => handleDeleteProduct(product.id)}>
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
    </div>
  );
}
