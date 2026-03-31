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
import { MoreHorizontal, PlusCircle, Trash2, Edit, ImageIcon, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useCollection, useFirestore, useMemoFirebase, addDocumentNonBlocking, updateDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import type { Product, Category } from "@/lib/types";
import { useLanguage } from "@/contexts/language-context";
import Image from "next/image";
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
  const [imageUrl, setImageUrl] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);

  useEffect(() => {
    if (currentProduct) {
      setNameEn(currentProduct.nameEn || "");
      setNameEs(currentProduct.nameEs || "");
      setCategoryId(currentProduct.categoryId || "");
      setPrice(currentProduct.price?.toString() || "");
      setImageUrl(currentProduct.imageUrl || "");
    } else {
      setNameEn("");
      setNameEs("");
      setCategoryId("");
      setPrice("");
      setImageUrl("");
    }
  }, [currentProduct, isDialogOpen]);

  const handleTranslate = async (source: 'en' | 'es') => {
    const textToTranslate = source === 'es' ? nameEs : nameEn;
    const targetLang = source === 'es' ? 'en' : 'es';
    const targetFieldEmpty = targetLang === 'en' ? !nameEn : !nameEs;

    if (!textToTranslate || !targetFieldEmpty) return;
    
    setIsTranslating(true);
    try {
      const result = await translateText({ text: textToTranslate, targetLang });
      if (targetLang === 'en') {
        setNameEn(result.translatedText);
      } else {
        setNameEs(result.translatedText);
      }
    } catch (error) {
      console.error("Translation error:", error);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleAddOrUpdateProduct = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    const productPrice = price ? parseFloat(price) : 0;
    const displayName = language === 'en' ? nameEn : nameEs;

    const productData = {
      nameEn,
      nameEs,
      categoryId,
      price: productPrice,
      imageUrl: imageUrl || `https://picsum.photos/seed/${nameEn}/200/200`,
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
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="nameEs" className="text-right">
                    {dictionary.common.nameEs}
                  </Label>
                  <div className="col-span-3 relative">
                    <Input 
                      id="nameEs" 
                      value={nameEs}
                      onChange={(e) => setNameEs(e.target.value)}
                      onBlur={() => handleTranslate('es')}
                      className={`w-full ${isTranslating ? 'opacity-50' : ''}`}
                      required 
                    />
                    {isTranslating && !nameEs && (
                      <div className="absolute right-2 top-2.5">
                        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                      </div>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="nameEn" className="text-right">
                    {dictionary.common.nameEn}
                  </Label>
                  <div className="col-span-3 relative">
                    <Input 
                      id="nameEn" 
                      value={nameEn}
                      onChange={(e) => setNameEn(e.target.value)}
                      onBlur={() => handleTranslate('en')}
                      className={`w-full ${isTranslating ? 'opacity-50' : ''}`}
                      required 
                    />
                    {isTranslating && !nameEn && (
                      <div className="absolute right-2 top-2.5">
                        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                      </div>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="categoryId" className="text-right">
                    {dictionary.products.categoryLabel}
                  </Label>
                  <div className="col-span-3">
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
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="price" className="text-right">
                    {dictionary.products.priceLabel}
                  </Label>
                  <Input 
                    id="price" 
                    type="number" 
                    step="0.01" 
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="col-span-3" 
                    required 
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="imageUrl" className="text-right">
                    {dictionary.products.imageUrlLabel}
                  </Label>
                  <Input 
                    id="imageUrl" 
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="col-span-3" 
                    placeholder="https://..." 
                  />
                </div>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button type="button" variant="secondary">{dictionary.common.cancel}</Button>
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

      <div className="border rounded-lg bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]"></TableHead>
              <TableHead>{dictionary.common.nameEn}</TableHead>
              <TableHead>{dictionary.common.nameEs}</TableHead>
              <TableHead>{dictionary.products.categoryHeader}</TableHead>
              <TableHead>{dictionary.products.priceHeader}</TableHead>
              <TableHead className="text-right">{dictionary.common.actions}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(productsLoading || categoriesLoading) && <TableRow><TableCell colSpan={6} className="text-center py-8">{dictionary.common.loading}</TableCell></TableRow>}
            {!productsLoading && products && products.length === 0 && (
                <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No hay productos registrados.</TableCell></TableRow>
            )}
            {products && products.map((product) => (
              <TableRow key={product.id}>
                <TableCell>
                  <div className="relative h-10 w-10 overflow-hidden rounded-md border bg-muted">
                    {product.imageUrl ? (
                      <Image
                        src={product.imageUrl}
                        alt={language === 'en' ? product.nameEn : product.nameEs}
                        fill
                        className="object-cover"
                        sizes="40px"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <ImageIcon className="h-4 w-4 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell className="font-medium">{product.nameEn}</TableCell>
                <TableCell className="font-medium">{product.nameEs}</TableCell>
                <TableCell>{getCategoryName(product.categoryId)}</TableCell>
                <TableCell>${product.price?.toFixed(2)}</TableCell>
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
