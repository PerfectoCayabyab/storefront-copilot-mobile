export type Store = {
  id: string;
  owner_id: string;
  name: string;
  description: string | null;
  currency: string;
  created_at: string;
};

export type ProductStatus = "active" | "draft" | "archived";

export type Product = {
  id: string;
  store_id: string;
  title: string;
  description: string | null;
  price: number;
  inventory: number;
  category: string | null;
  status: ProductStatus;
  created_at: string;
  updated_at: string;
};

export type OrderStatus = "pending" | "paid" | "fulfilled" | "refunded";

export type Order = {
  id: string;
  store_id: string;
  customer_name: string;
  total: number;
  status: OrderStatus;
  placed_at: string;
};

export type ChatMessage = {
  role: "user" | "model";
  text: string;
};

export function formatMoney(value: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
    }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}
