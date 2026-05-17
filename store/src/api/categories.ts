import { api } from '@/lib/api';

export interface Category {
  id: number;
  name: string;
  slug: string;
}

export async function fetchCategories() {
  return api.get<Category[]>('/categories');
}
