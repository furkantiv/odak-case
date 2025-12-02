"use client";

import { useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { apiFetch } from "../../lib/api";
import { UserFormData } from "../../lib/types";
import { PageLayout, PageHeader, Card, ErrorMessage } from "../../components";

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

const roleOptions = [
  { value: "admin", text: "Admin" },
  { value: "manager", text: "Manager" },
  { value: "sales", text: "Sales" },
  { value: "customer", text: "Customer" },
];

export default function NewUserPage() {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const formInstanceRef = useRef<any>(null);

  const [formData] = useState<UserFormData>({
    email: "",
    password: "",
    username: "",
    fullName: "",
    role: "customer",
    department: "",
    isActive: true,
  });

  const onFormInitialized = useCallback((e: any) => {
    formInstanceRef.current = e.component;
  }, []);

  const handleSubmit = useCallback(async () => {
    const form = formInstanceRef.current;
    if (!form) return;

    const validationResult = form.validate();
    if (!validationResult.isValid) return;

    const data = form.option("formData") as UserFormData;

    setIsSaving(true);
    setError(null);

    try {
      await apiFetch("/users", {
        method: "POST",
        body: JSON.stringify({ ...data, createdAt: new Date().toISOString() }),
      });
      router.push("/users");
    } catch (err: any) {
      setError(err.message || "Failed to create user");
    } finally {
      setIsSaving(false);
    }
  }, [router]);

  return (
    <PageLayout>
      <PageHeader title="Create New User" />

      {error && <ErrorMessage message={error} onRetry={() => setError(null)} />}

      <Card className="max-w-3xl w-full">
        <Form formData={formData} labelLocation="top" onInitialized={onFormInitialized}>
          <GroupItem colCount={2} colCountByScreen={{ xs: 1, sm: 2 }}>
            <SimpleItem
              dataField="fullName"
              label={{ text: "Full Name" }}
              editorOptions={{ placeholder: "Enter full name" }}
              validationRules={[{ type: "required", message: "Full name is required" }]}
            />
            <SimpleItem
              dataField="username"
              label={{ text: "Username" }}
              editorOptions={{ placeholder: "Enter username" }}
              validationRules={[{ type: "required", message: "Username is required" }]}
            />
          </GroupItem>

          <GroupItem colCount={2} colCountByScreen={{ xs: 1, sm: 2 }}>
            <SimpleItem
              dataField="email"
              label={{ text: "Email" }}
              editorOptions={{ placeholder: "Enter email" }}
              validationRules={[
                { type: "required", message: "Email is required" },
                { type: "email", message: "Invalid email format" },
              ]}
            />
            <SimpleItem
              dataField="password"
              label={{ text: "Password" }}
              editorType="dxTextBox"
              editorOptions={{ mode: "password", placeholder: "Enter password" }}
              validationRules={[
                { type: "required", message: "Password is required" },
                { type: "stringLength", min: 6, message: "Password must be at least 6 characters" },
              ]}
            />
          </GroupItem>

          <GroupItem colCount={2} colCountByScreen={{ xs: 1, sm: 2 }}>
            <SimpleItem
              dataField="role"
              label={{ text: "Role" }}
              editorType="dxSelectBox"
              editorOptions={{ items: roleOptions, valueExpr: "value", displayExpr: "text" }}
            />
            <SimpleItem
              dataField="department"
              label={{ text: "Department" }}
              editorOptions={{ placeholder: "Enter department" }}
            />
          </GroupItem>

          <SimpleItem dataField="isActive" label={{ text: "Active" }} editorType="dxCheckBox" />

          <GroupItem colCount={2} colCountByScreen={{ xs: 1, sm: 2 }}>
            <ButtonItem
              buttonOptions={{
                text: isSaving ? "Saving..." : "Create User",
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
                onClick: () => router.push("/users"),
              }}
            />
          </GroupItem>
        </Form>
      </Card>
    </PageLayout>
  );
}
