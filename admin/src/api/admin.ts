import { api } from '@/lib/api';

export async function fetchAdminOrders(params?: { status?: string }) {
  const sp = new URLSearchParams();
  if (params?.status) sp.set('status', params.status);
  return api.get<{ items: any[]; total: number }>(`/orders/admin/all?${sp.toString()}`);
}
