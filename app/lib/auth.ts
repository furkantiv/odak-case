// Authentication utilities

import { apiFetch, ApiError } from "./api";

export interface User {
  id: number;
  email: string;
  username: string;
  fullName: string;
  role: string;
  department?: string;
  isActive: boolean;
  createdAt: string;
}

export interface LoginResponse {
  accessToken: string;
  user: User;
}

export interface AuthState {
  accessToken: string | null;
  user: User | null;
}

// Login with email and password
export async function login(email: string, password: string): Promise<LoginResponse> {
  const response = await apiFetch<LoginResponse>("/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  // Store in localStorage
  if (typeof window !== "undefined") {
    localStorage.setItem("accessToken", response.accessToken);
    localStorage.setItem("user", JSON.stringify(response.user));
  }

  return response;
}

// Logout - clear stored auth data
export function logout(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("user");
  }
}

// Get current auth state from localStorage
export function getAuthState(): AuthState {
  if (typeof window === "undefined") {
    return { accessToken: null, user: null };
  }

  const accessToken = localStorage.getItem("accessToken");
  const userStr = localStorage.getItem("user");
  const user = userStr ? JSON.parse(userStr) : null;

  return { accessToken, user };
}

// Check if user is authenticated
export function isAuthenticated(): boolean {
  const { accessToken } = getAuthState();
  return !!accessToken;
}

