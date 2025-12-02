// API configuration and utilities

import { DashboardData, Order, Product, User } from "./types";

export const API_BASE_URL = "http://localhost:4000";

export interface ApiError {
  message: string;
  status: number;
}

export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorText = await response.text();
    let message = "An error occurred";
    try {
      message = JSON.parse(errorText);
    } catch {
      message = errorText || response.statusText;
    }
    throw { message, status: response.status } as ApiError;
  }

  // Handle empty responses
  const text = await response.text();
  if (!text) {
    return {} as T;
  }

  return JSON.parse(text) as T;
}

export async function fetchDashboardData(): Promise<DashboardData> {
  try {
    const [usersData, productsData, ordersData] = await Promise.all([
      apiFetch<User[]>("/users"),
      apiFetch<Product[]>("/products"),
      apiFetch<Order[]>("/orders"),
    ]);

    return {
      totalUsers: usersData.length,
      activeUsers: usersData.filter((u) => u.isActive).length,
      totalProducts: productsData.length,
      totalOrders: ordersData.length,
      pendingOrders: ordersData.filter((o) => o.status === "Pending").length,
      totalRevenue: ordersData.reduce((sum, o) => sum + o.totalAmount, 0),
      orders: ordersData,
      users: usersData,
    };
  } catch (error) {
    console.error("Failed to fetch dashboard data:", error);
    throw new Error("Failed to fetch dashboard data");
  }
}