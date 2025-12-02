"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { isAuthenticated } from "../../lib/auth";
import { apiFetch } from "../../lib/api";
import Header from "../../components/Header";

// Dynamically import DevExtreme Form to avoid SSR issues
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

interface UserFormData {
  email: string;
  password: string;
  username: string;
  fullName: string;
  role: string;
  department: string;
  isActive: boolean;
}

export default function NewUserPage() {
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);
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

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/login");
    } else {
      setIsReady(true);
    }
  }, [router]);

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
        body: JSON.stringify({
          ...data,
          createdAt: new Date().toISOString(),
        }),
      });
      router.push("/users");
    } catch (err: any) {
      setError(err.message || "Failed to create user");
    } finally {
      setIsSaving(false);
    }
  }, [router]);

  const handleCancel = () => {
    router.push("/users");
  };

  if (!isReady) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  const roleOptions = [
    { value: "admin", text: "Admin" },
    { value: "manager", text: "Manager" },
    { value: "sales", text: "Sales" },
    { value: "customer", text: "Customer" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-3xl mx-auto px-4 py-6">
        <div className="mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Create New User</h2>
        </div>

        {error && (
          <div className="mb-4 p-3 text-sm text-red-700 bg-red-100 rounded-md">
            {error}
          </div>
        )}

        <div className="bg-white rounded-lg shadow p-6">
          <Form formData={formData} labelLocation="top" onInitialized={onFormInitialized}>
            <GroupItem colCount={2}>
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

            <GroupItem colCount={2}>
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

            <GroupItem colCount={2}>
              <SimpleItem
                dataField="role"
                label={{ text: "Role" }}
                editorType="dxSelectBox"
                editorOptions={{
                  items: roleOptions,
                  valueExpr: "value",
                  displayExpr: "text",
                }}
              />
              <SimpleItem
                dataField="department"
                label={{ text: "Department" }}
                editorOptions={{ placeholder: "Enter department" }}
              />
            </GroupItem>

            <SimpleItem
              dataField="isActive"
              label={{ text: "Active" }}
              editorType="dxCheckBox"
            />

            <GroupItem colCount={2}>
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

