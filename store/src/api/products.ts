import { api } from '@/lib/api';

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  image_url: string | null;
  category_id: number;
  sku: string;
  stock: number;
}

export interface ProductListResponse {
  items: Product[];
  total: number;
}

export async function fetchProducts(params: { q?: string; category_id?: number; page?: number }) {
  const searchParams = new URLSearchParams();
  if (params.q) searchParams.set('q', params.q);
  if (params.category_id) searchParams.set('category_id', String(params.category_id));
  if (params.page) searchParams.set('page', String(params.page));
  return api.get<ProductListResponse>(`/products?${searchParams.toString()}`);
}

export async function fetchProduct(slug: string) {
  return api.get<Product>(`/products/${slug}`);
}
