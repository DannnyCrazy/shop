import { api } from '@/lib/api';

export interface Category {
  id: number; name: string; slug: string; description: string | null;
}

export async function fetchCategories() {
  return api.get<Category[]>('/categories');
}
