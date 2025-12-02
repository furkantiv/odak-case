"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import dynamic from "next/dynamic";
import { apiFetch } from "../../lib/api";
import { UserFormData } from "../../lib/types";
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

const roleOptions = [
  { value: "admin", text: "Admin" },
  { value: "manager", text: "Manager" },
  { value: "sales", text: "Sales" },
  { value: "customer", text: "Customer" },
];

export default function EditUserPage() {
  const router = useRouter();
  const params = useParams();
  const userId = params.id as string;

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<UserFormData | null>(null);
  const formInstanceRef = useRef<any>(null);

  useEffect(() => {
    fetchUser();
  }, [userId]);

  const fetchUser = async () => {
    try {
      setIsLoading(true);
      const user = await apiFetch<UserFormData>(`/users/${userId}`);
      setFormData({ ...user, password: "", department: user.department || "" });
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
      const updateData: Partial<UserFormData> = {
        email: data.email,
        username: data.username,
        fullName: data.fullName,
        role: data.role,
        department: data.department,
        isActive: data.isActive,
      };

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

  if (isLoading) {
    return (
      <PageLayout>
        <Loading message="Loading user..." />
      </PageLayout>
    );
  }

  if (!formData) {
    return (
      <PageLayout>
        <Card>
          <ErrorMessage message="User not found" />
        </Card>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <PageHeader title={`Edit User: ${formData.fullName}`} />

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
              label={{ text: "Password (leave empty to keep current)" }}
              editorType="dxTextBox"
              editorOptions={{ mode: "password", placeholder: "Enter new password" }}
              validationRules={[
                { type: "stringLength", min: 6, message: "Password must be at least 6 characters", ignoreEmptyValue: true },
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
                onClick: () => router.push("/users"),
              }}
            />
          </GroupItem>
        </Form>
      </Card>
    </PageLayout>
  );
}
