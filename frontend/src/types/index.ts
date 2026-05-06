export type Role = "user" | "admin";
export type Mode = "gym" | "shop";

export interface User {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  role: Role;
}

export interface MembershipPlan {
  _id: string;
  title: string;
  durationMonths: number;
  price: number;
  facilities: string[];
}

export interface Subscription {
  _id: string;
  plan: MembershipPlan;
  status: "active" | "expired";
  endDate: string;
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  image: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  _id: string;
  totalAmount: number;
  paymentStatus: "paid" | "pending";
  createdAt: string;
  items: { product: Product; quantity: number; price: number }[];
}
