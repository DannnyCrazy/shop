import { api } from '@/lib/api';

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
}

export interface Order {
  id: number;
  user_id: number;
  status: string;
  total_amount: number;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
}

export async function fetchOrders() {
  return api.get<Order[]>('/orders');
}

export async function fetchOrder(id: number) {
  return api.get<Order>(`/orders/${id}`);
}
