"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { apiFetch } from "../lib/api";
import { Product } from "../lib/types";
import { PageLayout, PageHeader, Card, Button, Loading } from "../components";

const DataGrid = dynamic(
  () => import("devextreme-react/data-grid").then((mod) => mod.default),
  { ssr: false }
);

const Column = dynamic(
  () => import("devextreme-react/data-grid").then((mod) => mod.Column),
  { ssr: false }
);

const DxButton = dynamic(
  () => import("devextreme-react/data-grid").then((mod) => mod.Button),
  { ssr: false }
);

const Editing = dynamic(
  () => import("devextreme-react/data-grid").then((mod) => mod.Editing),
  { ssr: false }
);

export default function ProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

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
    fetchProducts();
  }, [fetchProducts]);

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

  return (
    <PageLayout>
      <PageHeader
        title="Product Management"
        actions={
          <Button onClick={() => router.push("/products/new")}>
            + New Product
          </Button>
        }
      />

      <Card noPadding>
        {isLoading ? (
          <Loading message="Loading products..." />
        ) : (
          <div className="overflow-x-auto">
            <DataGrid
              dataSource={products}
              keyExpr="id"
              showBorders={true}
              rowAlternationEnabled={true}
              columnAutoWidth={true}
              onRowRemoved={handleDelete}
              columnMinWidth={100}
            >
            <Editing mode="row" allowDeleting={true} useIcons={true} />
            <Column dataField="id" caption="ID" width={60} allowEditing={false} />
            <Column dataField="name" caption="Name" />
            <Column dataField="sku" caption="SKU" width={120} />
            <Column dataField="category" caption="Category" width={120} />
            <Column dataField="price" caption="Price" dataType="number" format="#,##0.00" width={100} />
            <Column dataField="currency" caption="Currency" width={80} />
            <Column dataField="stock" caption="Stock" dataType="number" width={80} />
            <Column dataField="isActive" caption="Active" width={80} dataType="boolean" />
            <Column type="buttons" width={100} caption="Actions">
              <DxButton text="Edit" icon="edit" hint="Edit product" onClick={handleEdit} />
              <DxButton name="delete" />
            </Column>
            </DataGrid>
          </div>
        )}
      </Card>
    </PageLayout>
  );
}
