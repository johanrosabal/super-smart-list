import type { User, Category, Brand, Product, ShoppingList } from './types';

export const users: User[] = [
  { id: 'user-1', name: 'Admin User', email: 'admin@example.com', password: 'adminpassword', avatarUrl: 'https://picsum.photos/seed/201/100/100', role: 'ADMIN', firstName: 'Admin', lastName: 'User' },
  { id: 'user-2', name: 'Normal User', email: 'user@example.com', password: 'userpassword', avatarUrl: 'https://picsum.photos/seed/202/100/100', role: 'NORMAL', firstName: 'Normal', lastName: 'User' },
];

export let categories: Category[] = [
  { id: 'cat-1', name: 'Dairy & Eggs' },
  { id: 'cat-2', name: 'Bakery' },
  { id: 'cat-3', name: 'Fruits & Vegetables' },
  { id: 'cat-4', name: 'Meat & Seafood' },
  { id: 'cat-5', name: 'Pantry' },
];

export let brands: Brand[] = [
    { id: 'brand-1', name: 'Happy Cow' },
    { id: 'brand-2', name: 'Golden Bake' },
    { id: 'brand-3', name: 'Fresh Farms' },
    { id: 'brand-4', name: 'Ocean\'s Best' },
    { id: 'brand-5', name: 'Pantry Essentials' },
];

export let products: Product[] = [
    { id: 'prod-1', name: 'Whole Milk', brand: brands[0], category: categories[0], imageUrl: 'https://picsum.photos/seed/101/200/200' },
    { id: 'prod-2', name: 'Sourdough Bread', brand: brands[1], category: categories[1], imageUrl: 'https://picsum.photos/seed/102/200/200' },
    { id: 'prod-3', name: 'Bananas', brand: brands[2], category: categories[2], imageUrl: 'https://picsum.photos/seed/104/200/200' },
    { id: 'prod-4', name: 'Chicken Breast', brand: brands[3], category: categories[3] },
    { id: 'prod-5', name: 'Canned Tomatoes', brand: brands[4], category: categories[4] },
    { id: 'prod-6', name: 'Cheddar Cheese', brand: brands[0], category: categories[0], imageUrl: 'https://picsum.photos/seed/103/200/200' },
    { id: 'prod-7', name: 'Free-range Eggs', brand: brands[0], category: categories[0], imageUrl: 'https://picsum.photos/seed/105/200/200' },
];

export const shoppingLists: ShoppingList[] = [
  {
    id: 'list-1',
    name: 'Weekly Groceries',
    description: 'Essentials for the week',
    ownerId: 'user-2',
    createdAt: '2024-07-29',
    items: [
      { id: 'item-1', product: products[0], quantity: 2, isCompleted: false, notes: "Get 2% fat" },
      { id: 'item-2', product: products[1], quantity: 1, isCompleted: true },
      { id: 'item-3', product: products[2], quantity: 5, isCompleted: false },
    ],
  },
  {
    id: 'list-2',
    name: 'BBQ Party',
    description: 'Supplies for the weekend BBQ',
    ownerId: 'user-2',
    createdAt: '2024-07-28',
    items: [
      { id: 'item-4', product: products[3], quantity: 4, isCompleted: false, notes: "Boneless, skinless" },
    ],
  },
   {
    id: 'list-3',
    name: 'Admin\'s List',
    description: 'An example list for the admin user',
    ownerId: 'user-1',
    createdAt: '2024-07-27',
    items: [
      { id: 'item-5', product: products[5], quantity: 1, isCompleted: false, notes: "Extra sharp" },
    ],
  },
];
