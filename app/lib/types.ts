// Shared TypeScript types for the application

export interface User {
  id: number;
  email: string;
  password?: string;
  username: string;
  fullName: string;
  role: "admin" | "manager" | "sales" | "customer";
  department?: string;
  isActive: boolean;
  createdAt: string;
}

export interface Product {
  id: number;
  name: string;
  sku: string;
  price: number;
  currency: "TRY" | "USD" | "EUR";
  imageUrl: string;
  category: string;
  stock: number;
  isActive: boolean;
}

export interface Order {
  id: number;
  userId: number;
  orderDate: string;
  status: "Pending" | "Completed" | "Shipped" | "Cancelled";
  note: string;
  totalAmount: number;
}

export interface OrderItem {
  id: number;
  orderId: number;
  userId: number;
  productId: number;
  quantity: number;
  unitPrice: number;
  discountPercent: number;
  lineTotal: number;
}

// Auth types
export interface AuthUser {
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
  user: AuthUser;
}

export interface AuthState {
  accessToken: string | null;
  user: AuthUser | null;
}

// Dashboard stats
export interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  totalRevenue: number;
}

export interface DashboardData extends DashboardStats {
  orders: Order[];
  users: User[];
}

// Form data types
export interface UserFormData {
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

export interface ProductFormData {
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

