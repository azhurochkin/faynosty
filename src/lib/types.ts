export interface Category {
  id: number;
  name: string;
  slug: string;
}

export interface Product {
  id: number;
  name: string;
  description: string | null;
  price_cents: number;
  image: string;
  category_id: number;
}

export interface OrderItem {
  id: number;
  order_id: string;
  product_id: number;
  quantity: number;
  unit_price_cents: number;
}

export interface Order {
  id: string;
  user_id: string;
  status: "pending" | "paid" | "cancelled";
  total_cents: number;
  shipping_name: string;
  shipping_address: string;
  shipping_city: string;
  shipping_zip: string;
  shipping_country: string;
  shipping_phone: string;
  stripe_session_id: string | null;
  created_at: string;
  order_items: OrderItem[];
}

export interface CartLine {
  productId: number;
  name: string;
  image: string;
  priceCents: number;
  quantity: number;
}
