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
import { MoreHorizontal, PlusCircle, Trash2, Edit, ImageIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useCollection, useFirestore, useMemoFirebase, addDocumentNonBlocking, updateDocumentNonBlocking, deleteDocumentNonBlocking } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import type { Product, Category } from "@/lib/types";
import { useLanguage } from "@/contexts/language-context";
import Image from "next/image";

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

  const handleAddOrUpdateProduct = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const nameEn = formData.get("nameEn") as string;
    const nameEs = formData.get("nameEs") as string;
    const categoryId = formData.get("categoryId") as string;
    const priceValue = formData.get("price") as string;
    const price = priceValue ? parseFloat(priceValue) : 0;
    const imageUrl = formData.get("imageUrl") as string;

    const displayName = language === 'en' ? nameEn : nameEs;

    const productData = {
      nameEn,
      nameEs,
      categoryId,
      price,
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

  const getCategoryName = (categoryId: string) => {
    const cat = categories?.find(c => c.id === categoryId);
    if (!cat) return "---";
    return language === 'en' ? cat.nameEn : cat.nameEs;
  };

  return (
    <div className="space-y-6">
      <div id="products-header" className="flex items-center justify-between">
        <div id="products-title-section">
          <h1 id="products-title" className="text-3xl font-bold font-headline">{dictionary.products.manageTitle}</h1>
          <p id="products-description" className="text-muted-foreground">{dictionary.products.manageDescription}</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button id="add-product-button" onClick={() => openDialog(null)} disabled={!categories || categories.length === 0}>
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
            <form id="product-form" onSubmit={handleAddOrUpdateProduct}>
              <div id="product-form-fields" className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="nameEn" className="text-right">
                    {dictionary.common.nameEn}
                  </Label>
                  <Input id="nameEn" name="nameEn" defaultValue={currentProduct?.nameEn || ''} className="col-span-3" required />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="nameEs" className="text-right">
                    {dictionary.common.nameEs}
                  </Label>
                  <Input id="nameEs" name="nameEs" defaultValue={currentProduct?.nameEs || ''} className="col-span-3" required />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="categoryId" className="text-right">
                    {dictionary.products.categoryLabel}
                  </Label>
                  <div className="col-span-3">
                    <Select name="categoryId" defaultValue={currentProduct?.categoryId}>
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
                  <Input id="price" name="price" type="number" step="0.01" defaultValue={currentProduct?.price || ''} className="col-span-3" required />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="imageUrl" className="text-right">
                    {dictionary.products.imageUrlLabel}
                  </Label>
                  <Input id="imageUrl" name="imageUrl" defaultValue={currentProduct?.imageUrl || ''} className="col-span-3" placeholder="https://..." />
                </div>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button id="cancel-product-button" type="button" variant="secondary">{dictionary.common.cancel}</Button>
                </DialogClose>
                <Button id="save-product-button" type="submit">{dictionary.common.saveChanges}</Button>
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

      <div id="products-table-container" className="border rounded-lg bg-card">
        <Table id="products-table">
          <TableHeader id="products-table-header">
            <TableRow id="products-table-header-row">
              <TableHead className="w-[80px]"></TableHead>
              <TableHead id="product-name-en-header">{dictionary.common.nameEn}</TableHead>
              <TableHead id="product-name-es-header">{dictionary.common.nameEs}</TableHead>
              <TableHead id="product-category-header">{dictionary.products.categoryHeader}</TableHead>
              <TableHead id="product-price-header">{dictionary.products.priceHeader}</TableHead>
              <TableHead id="product-actions-header" className="text-right">{dictionary.common.actions}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody id="products-table-body">
            {(productsLoading || categoriesLoading) && <TableRow><TableCell colSpan={6} className="text-center py-8">{dictionary.common.loading}</TableCell></TableRow>}
            {!productsLoading && products && products.length === 0 && (
                <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No hay productos registrados.</TableCell></TableRow>
            )}
            {products && products.map((product) => (
              <TableRow id={`product-row-${product.id}`} key={product.id}>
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
                      <Button id={`product-actions-button-${product.id}`} variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">{dictionary.common.openMenu}</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent id={`product-actions-content-${product.id}`} align="end">
                      <DropdownMenuItem id={`edit-product-item-${product.id}`} onClick={() => openDialog(product)}>
                        <Edit className="mr-2 h-4 w-4" />
                        {dictionary.common.edit}
                      </DropdownMenuItem>
                      <DropdownMenuItem id={`delete-product-item-${product.id}`} className="text-red-600" onClick={() => handleDeleteProduct(product.id)}>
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
