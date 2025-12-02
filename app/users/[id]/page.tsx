"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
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
  id?: number;
  email: string;
  password?: string;
  username: string;
  fullName: string;
  role: string;
  department: string;
  isActive: boolean;
  createdAt?: string;
}

export default function EditUserPage() {
  const router = useRouter();
  const params = useParams();
  const userId = params.id as string;

  const [isReady, setIsReady] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<UserFormData | null>(null);
  const formInstanceRef = useRef<any>(null);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/login");
    } else {
      setIsReady(true);
    }
  }, [router]);

  useEffect(() => {
    if (isReady && userId) {
      fetchUser();
    }
  }, [isReady, userId]);

  const fetchUser = async () => {
    try {
      setIsLoading(true);
      const user = await apiFetch<UserFormData>(`/users/${userId}`);
      // Don't include password in form data for security
      setFormData({
        ...user,
        password: "", // Empty password field for editing
        department: user.department || "",
      });
    } catch (err: any) {
      setError(err.message || "Failed to load user");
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

    const data = form.option("formData") as UserFormData;

    setIsSaving(true);
    setError(null);

    try {
      // Only include password if it was changed
      const updateData: Partial<UserFormData> = {
        email: data.email,
        username: data.username,
        fullName: data.fullName,
        role: data.role,
        department: data.department,
        isActive: data.isActive,
      };

      // Include password only if provided
      if (data.password && data.password.length > 0) {
        updateData.password = data.password;
      }

      await apiFetch(`/users/${userId}`, {
        method: "PATCH",
        body: JSON.stringify(updateData),
      });
      router.push("/users");
    } catch (err: any) {
      setError(err.message || "Failed to update user");
    } finally {
      setIsSaving(false);
    }
  }, [router, userId]);

  const handleCancel = () => {
    router.push("/users");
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
            User not found
          </div>
        </main>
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
          <h2 className="text-xl font-semibold text-gray-900">
            Edit User: {formData.fullName}
          </h2>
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
                label={{ text: "Password (leave empty to keep current)" }}
                editorType="dxTextBox"
                editorOptions={{ mode: "password", placeholder: "Enter new password" }}
                validationRules={[
                  {
                    type: "stringLength",
                    min: 6,
                    message: "Password must be at least 6 characters",
                    ignoreEmptyValue: true,
                  },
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

