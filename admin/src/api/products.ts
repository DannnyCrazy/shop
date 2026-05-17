import { api } from '@/lib/api';

export interface Product {
  id: number; name: string; slug: string;
  description: string | null; price: number; image_url: string | null;
  category_id: number; sku: string; stock: number;
  created_at: string; updated_at: string;
}

export async function fetchProducts() {
  return api.get<{ items: Product[]; total: number }>('/products');
}

export async function createProduct(data: Omit<Product, 'id' | 'created_at' | 'updated_at'>) {
  return api.post<Product>('/products', data);
}

export async function updateProduct(id: number, data: Partial<Product>) {
  return api.put<Product>(`/products/${id}`, data);
}

export async function deleteProduct(id: number) {
  return api.delete(`/products/${id}`);
}
