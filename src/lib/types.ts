export type User = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  role: 'ADMIN' | 'NORMAL';
  password?: string;
  uid?: string;
  displayName?: string;
  firstName: string;
  lastName: string;
  secondLastName?: string;
  phoneNumber?: string;
  birthDate?: string;
};

export type Category = {
  id: string;
  nameEn: string;
  nameEs: string;
};

export type Brand = {
  id:string;
  name: string;
};

export type Product = {
  id: string;
  nameEn: string;
  nameEs: string;
  categoryId: string;
  price: number;
  imageUrl?: string;
  brandId?: string;
};

export type ListItem = {
  id: string;
  product: Product;
  quantity: number;
  notes?: string;
  isCompleted: boolean;
};

export type ShoppingList = {
  id: string;
  name: string;
  description: string;
  ownerId: string;
  items: ListItem[];
  createdAt: string;
};
