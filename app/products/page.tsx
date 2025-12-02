"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { isAuthenticated } from "../lib/auth";
import { apiFetch } from "../lib/api";
import Header from "../components/Header";

const DataGrid = dynamic(
  () => import("devextreme-react/data-grid").then((mod) => mod.default),
  { ssr: false }
);

const Column = dynamic(
  () => import("devextreme-react/data-grid").then((mod) => mod.Column),
  { ssr: false }
);

const Button = dynamic(
  () => import("devextreme-react/data-grid").then((mod) => mod.Button),
  { ssr: false }
);

const Editing = dynamic(
  () => import("devextreme-react/data-grid").then((mod) => mod.Editing),
  { ssr: false }
);

interface Product {
  id: number;
  name: string;
  sku: string;
  price: number;
  currency: string;
  imageUrl: string;
  category: string;
  stock: number;
  isActive: boolean;
}

export default function ProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/login");
    } else {
      setIsReady(true);
    }
  }, [router]);

  const fetchProducts = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await apiFetch<Product[]>("/products");
      setProducts(data);
    } catch (error) {
      console.error("Failed to fetch products:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isReady) {
      fetchProducts();
    }
  }, [isReady, fetchProducts]);

  const handleEdit = (e: any) => {
    if (e.row?.data?.id) {
      router.push(`/products/${e.row.data.id}`);
    }
  };

  const handleDelete = async (e: any) => {
    const productId = e.data?.id;
    if (!productId) return;

    try {
      await apiFetch(`/products/${productId}`, { method: "DELETE" });
      setProducts((prev) => prev.filter((p) => p.id !== productId));
    } catch (error) {
      console.error("Failed to delete product:", error);
      fetchProducts();
    }
  };

  const handleNewProduct = () => {
    router.push("/products/new");
  };

  if (!isReady) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Product Management</h2>
          <button
            onClick={handleNewProduct}
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md
                       hover:bg-blue-700 transition-colors"
          >
            + New Product
          </button>
        </div>

        <div className="bg-white rounded-lg shadow">
          {isLoading ? (
            <div className="p-8 text-center text-gray-500">Loading products...</div>
          ) : (
            <DataGrid
              dataSource={products}
              keyExpr="id"
              showBorders={true}
              rowAlternationEnabled={true}
              columnAutoWidth={true}
              onRowRemoved={handleDelete}
            >
              <Editing mode="row" allowDeleting={true} useIcons={true} />
              <Column dataField="id" caption="ID" width={60} allowEditing={false} />
              <Column dataField="name" caption="Name" />
              <Column dataField="sku" caption="SKU" width={120} />
              <Column dataField="category" caption="Category" width={120} />
              <Column dataField="price" caption="Price" dataType="number" format="#,##0.00" width={100} />
              <Column dataField="currency" caption="Currency" width={80} />
              <Column dataField="stock" caption="Stock" dataType="number" width={80} />
              <Column
                dataField="isActive"
                caption="Active"
                width={80}
                dataType="boolean"
              />
              <Column type="buttons" width={100} caption="Actions">
                <Button
                  text="Edit"
                  icon="edit"
                  hint="Edit product"
                  onClick={handleEdit}
                />
                <Button name="delete" />
              </Column>
            </DataGrid>
          )}
        </div>
      </main>
    </div>
  );
}

