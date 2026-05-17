import { api } from '@/lib/api';

export interface CartItem {
  id: number;
  quantity: number;
  product: {
    id: number;
    name: string;
    slug: string;
    price: number;
    image_url: string | null;
    stock: number;
  };
}

export async function fetchCart() {
  return api.get<CartItem[]>('/cart');
}

export async function updateCartItem(id: number, quantity: number) {
  return api.put(`/cart/items/${id}`, { quantity });
}

export async function removeCartItem(id: number) {
  return api.delete(`/cart/items/${id}`);
}

export async function checkout() {
  return api.post('/orders');
}
