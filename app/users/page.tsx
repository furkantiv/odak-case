"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { isAuthenticated } from "../lib/auth";
import { apiFetch } from "../lib/api";
import Header from "../components/Header";

// Dynamically import DevExtreme components to avoid SSR issues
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

interface User {
  id: number;
  email: string;
  username: string;
  fullName: string;
  role: string;
  department?: string;
  isActive: boolean;
  createdAt: string;
}

export default function UsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/login");
    } else {
      setIsReady(true);
    }
  }, [router]);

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
    if (isReady) {
      fetchUsers();
    }
  }, [isReady, fetchUsers]);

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
      // Refresh the list to restore state
      fetchUsers();
    }
  };

  const handleNewUser = () => {
    router.push("/users/new");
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
          <h2 className="text-xl font-semibold text-gray-900">User Management</h2>
          <button
            onClick={handleNewUser}
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md
                       hover:bg-blue-700 transition-colors"
          >
            + New User
          </button>
        </div>

        <div className="bg-white rounded-lg shadow">
          {isLoading ? (
            <div className="p-8 text-center text-gray-500">Loading users...</div>
          ) : (
            <DataGrid
              dataSource={users}
              keyExpr="id"
              showBorders={true}
              rowAlternationEnabled={true}
              columnAutoWidth={true}
              onRowRemoved={handleDelete}
            >
              <Editing mode="row" allowDeleting={true} useIcons={true} />
              <Column dataField="id" caption="ID" width={60} allowEditing={false} />
              <Column dataField="fullName" caption="Full Name" />
              <Column dataField="email" caption="Email" />
              <Column dataField="username" caption="Username" />
              <Column dataField="role" caption="Role" width={100} />
              <Column
                dataField="isActive"
                caption="Active"
                width={80}
                dataType="boolean"
              />
              <Column
                dataField="createdAt"
                caption="Created"
                dataType="datetime"
                format="yyyy-MM-dd"
                width={120}
              />
              <Column type="buttons" width={100} caption="Actions">
                <Button
                  text="Edit"
                  icon="edit"
                  hint="Edit user"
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
