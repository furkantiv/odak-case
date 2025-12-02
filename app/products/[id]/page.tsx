"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import dynamic from "next/dynamic";
import { isAuthenticated } from "../../lib/auth";
import { apiFetch } from "../../lib/api";
import Header from "../../components/Header";

const Form = dynamic(
  () => import("devextreme-react/form").then((mod) => mod.default),
  { ssr: false }
);

const SimpleItem = dynamic(
  () => import("devextreme-react/form").then((mod) => mod.SimpleItem),
  { ssr: false }
);

const GroupItem = dynamic(
  () => import("devextreme-react/form").then((mod) => mod.GroupItem),
  { ssr: false }
);

const ButtonItem = dynamic(
  () => import("devextreme-react/form").then((mod) => mod.ButtonItem),
  { ssr: false }
);

interface ProductFormData {
  id?: number;
  name: string;
  sku: string;
  price: number;
  currency: string;
  imageUrl: string;
  category: string;
  stock: number;
  isActive: boolean;
}

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params.id as string;

  const [isReady, setIsReady] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<ProductFormData | null>(null);
  const formInstanceRef = useRef<any>(null);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/login");
    } else {
      setIsReady(true);
    }
  }, [router]);

  useEffect(() => {
    if (isReady && productId) {
      fetchProduct();
    }
  }, [isReady, productId]);

  const fetchProduct = async () => {
    try {
      setIsLoading(true);
      const product = await apiFetch<ProductFormData>(`/products/${productId}`);
      setFormData(product);
    } catch (err: any) {
      setError(err.message || "Failed to load product");
    } finally {
      setIsLoading(false);
    }
  };

  const onFormInitialized = useCallback((e: any) => {
    formInstanceRef.current = e.component;
  }, []);

  const handleSubmit = useCallback(async () => {
    const form = formInstanceRef.current;
    if (!form) return;

    const validationResult = form.validate();
    if (!validationResult.isValid) return;

    const data = form.option("formData") as ProductFormData;

    setIsSaving(true);
    setError(null);

    try {
      await apiFetch(`/products/${productId}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      });
      router.push("/products");
    } catch (err: any) {
      setError(err.message || "Failed to update product");
    } finally {
      setIsSaving(false);
    }
  }, [router, productId]);

  const handleCancel = () => {
    router.push("/products");
  };

  if (!isReady || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  if (!formData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-3xl mx-auto px-4 py-6">
          <div className="bg-red-100 text-red-700 p-4 rounded-md">
            Product not found
          </div>
        </main>
      </div>
    );
  }

  const categoryOptions = [
    { value: "electronics", text: "Electronics" },
    { value: "accessories", text: "Accessories" },
    { value: "audio", text: "Audio" },
    { value: "office", text: "Office" },
    { value: "storage", text: "Storage" },
  ];

  const currencyOptions = [
    { value: "TRY", text: "TRY" },
    { value: "USD", text: "USD" },
    { value: "EUR", text: "EUR" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-3xl mx-auto px-4 py-6">
        <div className="mb-4">
          <h2 className="text-xl font-semibold text-gray-900">
            Edit Product: {formData.name}
          </h2>
        </div>

        {error && (
          <div className="mb-4 p-3 text-sm text-red-700 bg-red-100 rounded-md">
            {error}
          </div>
        )}

        <div className="bg-white rounded-lg shadow p-6">
          {/* Image Preview */}
          {formData.imageUrl && (
            <div className="mb-6">
              <img
                src={formData.imageUrl}
                alt={formData.name}
                className="w-full max-w-xs h-auto rounded-md border"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            </div>
          )}

          <Form formData={formData} labelLocation="top" onInitialized={onFormInitialized}>
            <GroupItem colCount={2}>
              <SimpleItem
                dataField="name"
                label={{ text: "Product Name" }}
                editorOptions={{ placeholder: "Enter product name" }}
                validationRules={[{ type: "required", message: "Name is required" }]}
              />
              <SimpleItem
                dataField="sku"
                label={{ text: "SKU" }}
                editorOptions={{ placeholder: "Enter SKU" }}
                validationRules={[{ type: "required", message: "SKU is required" }]}
              />
            </GroupItem>

            <GroupItem colCount={3}>
              <SimpleItem
                dataField="price"
                label={{ text: "Price" }}
                editorType="dxNumberBox"
                editorOptions={{ min: 0, format: "#,##0.00" }}
                validationRules={[{ type: "required", message: "Price is required" }]}
              />
              <SimpleItem
                dataField="currency"
                label={{ text: "Currency" }}
                editorType="dxSelectBox"
                editorOptions={{
                  items: currencyOptions,
                  valueExpr: "value",
                  displayExpr: "text",
                }}
              />
              <SimpleItem
                dataField="stock"
                label={{ text: "Stock" }}
                editorType="dxNumberBox"
                editorOptions={{ min: 0 }}
              />
            </GroupItem>

            <GroupItem colCount={2}>
              <SimpleItem
                dataField="category"
                label={{ text: "Category" }}
                editorType="dxSelectBox"
                editorOptions={{
                  items: categoryOptions,
                  valueExpr: "value",
                  displayExpr: "text",
                }}
              />
              <SimpleItem
                dataField="isActive"
                label={{ text: "Active" }}
                editorType="dxCheckBox"
              />
            </GroupItem>

            <SimpleItem
              dataField="imageUrl"
              label={{ text: "Image URL" }}
              editorOptions={{ placeholder: "https://example.com/image.jpg" }}
            />

            <GroupItem colCount={2}>
              <ButtonItem
                buttonOptions={{
                  text: isSaving ? "Saving..." : "Save Changes",
                  type: "success",
                  useSubmitBehavior: false,
                  disabled: isSaving,
                  onClick: handleSubmit,
                }}
              />
              <ButtonItem
                buttonOptions={{
                  text: "Cancel",
                  type: "normal",
                  onClick: handleCancel,
                }}
              />
            </GroupItem>
          </Form>
        </div>
      </main>
    </div>
  );
}

