"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import dynamic from "next/dynamic";
import { apiFetch } from "../../lib/api";
import { ProductFormData } from "../../lib/types";
import { PageLayout, PageHeader, Card, Loading, ErrorMessage } from "../../components";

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

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params.id as string;

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<ProductFormData | null>(null);
  const formInstanceRef = useRef<any>(null);

  useEffect(() => {
    fetchProduct();
  }, [productId]);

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

  if (isLoading) {
    return (
      <PageLayout>
        <Loading message="Loading product..." />
      </PageLayout>
    );
  }

  if (!formData) {
    return (
      <PageLayout>
        <Card>
          <ErrorMessage message="Product not found" />
        </Card>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <PageHeader title={`Edit Product: ${formData.name}`} />

      {error && <ErrorMessage message={error} onRetry={() => setError(null)} />}

      <Card className="max-w-3xl w-full">
        {/* Image Preview */}
        {formData.imageUrl && (
          <div className="mb-4 sm:mb-6">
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
          <GroupItem colCount={2} colCountByScreen={{ xs: 1, sm: 2 }}>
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

          <GroupItem colCount={3} colCountByScreen={{ xs: 1, sm: 2, md: 3 }}>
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
              editorOptions={{ items: currencyOptions, valueExpr: "value", displayExpr: "text" }}
            />
            <SimpleItem
              dataField="stock"
              label={{ text: "Stock" }}
              editorType="dxNumberBox"
              editorOptions={{ min: 0 }}
            />
          </GroupItem>

          <GroupItem colCount={2} colCountByScreen={{ xs: 1, sm: 2 }}>
            <SimpleItem
              dataField="category"
              label={{ text: "Category" }}
              editorType="dxSelectBox"
              editorOptions={{ items: categoryOptions, valueExpr: "value", displayExpr: "text" }}
            />
            <SimpleItem dataField="isActive" label={{ text: "Active" }} editorType="dxCheckBox" />
          </GroupItem>

          <SimpleItem
            dataField="imageUrl"
            label={{ text: "Image URL" }}
            editorOptions={{ placeholder: "https://example.com/image.jpg" }}
          />

          <GroupItem colCount={2} colCountByScreen={{ xs: 1, sm: 2 }}>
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
                onClick: () => router.push("/products"),
              }}
            />
          </GroupItem>
        </Form>
      </Card>
    </PageLayout>
  );
}
