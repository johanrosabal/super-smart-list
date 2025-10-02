
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/contexts/language-context";
import { Package, Shapes, UserCog } from "lucide-react";
import Link from "next/link";

export default function AdminDashboardPage() {
    const { dictionary } = useLanguage();
    
    return (
        <div id="admin-dashboard">
            <div id="admin-dashboard-header" className="mb-6">
                <h1 id="admin-dashboard-title" className="text-3xl font-bold font-headline">{dictionary.layout.admin} {dictionary.layout.dashboard}</h1>
                <p id="admin-dashboard-description" className="text-muted-foreground">
                    {dictionary.admin?.description || "Manage your application's data and settings."}
                </p>
            </div>

            <div id="admin-quick-actions" className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Link href="/admin/users" id="manage-users-link">
                    <Card id="manage-users-card" className="hover:shadow-md transition-shadow">
                        <CardHeader id="manage-users-card-header" className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle id="manage-users-card-title" className="text-sm font-medium font-headline">
                                {dictionary.layout.users}
                            </CardTitle>
                            <UserCog className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent id="manage-users-card-content">
                            <p id="manage-users-card-description" className="text-xs text-muted-foreground">
                                {dictionary.admin?.usersDescription || "View and manage user accounts."}
                            </p>
                        </CardContent>
                    </Card>
                </Link>
                <Link href="/admin/categories" id="manage-categories-link">
                    <Card id="manage-categories-card" className="hover:shadow-md transition-shadow">
                        <CardHeader id="manage-categories-card-header" className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle id="manage-categories-card-title" className="text-sm font-medium font-headline">
                                {dictionary.layout.categories}
                            </CardTitle>
                            <Shapes className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent id="manage-categories-card-content">
                            <p id="manage-categories-card-description" className="text-xs text-muted-foreground">
                                {dictionary.admin?.categoriesDescription || "Add, edit, and remove item categories."}
                            </p>
                        </CardContent>
                    </Card>
                </Link>
                <Link href="/admin/products" id="manage-products-link">
                    <Card id="manage-products-card" className="hover:shadow-md transition-shadow">
                        <CardHeader id="manage-products-card-header" className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle id="manage-products-card-title" className="text-sm font-medium font-headline">
                                {dictionary.layout.products}
                            </CardTitle>
                            <Package className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent id="manage-products-card-content">
                             <p id="manage-products-card-description" className="text-xs text-muted-foreground">
                                {dictionary.admin?.productsDescription || "View and manage all products."}
                            </p>
                        </CardContent>
                    </Card>
                </Link>
            </div>
        </div>
    );
}
