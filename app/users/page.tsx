"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { apiFetch } from "../lib/api";
import { User } from "../lib/types";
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

export default function UsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUsers = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await apiFetch<User[]>("/users");
      setUsers(data);
    } catch (error) {
      console.error("Failed to fetch users:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleEdit = (e: any) => {
    if (e.row?.data?.id) {
      router.push(`/users/${e.row.data.id}`);
    }
  };

  const handleDelete = async (e: any) => {
    const userId = e.data?.id;
    if (!userId) return;

    try {
      await apiFetch(`/users/${userId}`, { method: "DELETE" });
      setUsers((prev) => prev.filter((u) => u.id !== userId));
    } catch (error) {
      console.error("Failed to delete user:", error);
      fetchUsers();
    }
  };

  return (
    <PageLayout>
      <PageHeader
        title="User Management"
        actions={
          <Button onClick={() => router.push("/users/new")}>
            + New User
          </Button>
        }
      />

      <Card noPadding>
        {isLoading ? (
          <Loading message="Loading users..." />
        ) : (
          <div className="overflow-x-auto">
            <DataGrid
              dataSource={users}
              keyExpr="id"
              showBorders={true}
              rowAlternationEnabled={true}
              columnAutoWidth={true}
              onRowRemoved={handleDelete}
              columnMinWidth={100}
            >
            <Editing mode="row" allowDeleting={true} useIcons={true} />
            <Column dataField="id" caption="ID" width={60} allowEditing={false} />
            <Column dataField="fullName" caption="Full Name" />
            <Column dataField="email" caption="Email" />
            <Column dataField="username" caption="Username" />
            <Column dataField="role" caption="Role" width={100} />
            <Column dataField="isActive" caption="Active" width={80} dataType="boolean" />
            <Column dataField="createdAt" caption="Created" dataType="datetime" format="yyyy-MM-dd" width={120} />
            <Column type="buttons" width={100} caption="Actions">
              <DxButton text="Edit" icon="edit" hint="Edit user" onClick={handleEdit} />
              <DxButton name="delete" />
            </Column>
            </DataGrid>
          </div>
        )}
      </Card>
    </PageLayout>
  );
}
