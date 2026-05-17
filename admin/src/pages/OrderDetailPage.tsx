import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '@/lib/api';
import { fetchAdminOrders } from '@/api/admin';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const statusLabels: Record<string, string> = {
  pending: '待处理', confirmed: '已确认', shipped: '已发货',
  delivered: '已完成', cancelled: '已取消',
};

export default function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    fetchAdminOrders().then((r) => {
      setOrder(r.items.find((o) => o.id === Number(id)) || null);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  const handleStatus = async (status: string) => {
    if (!id) return;
    await api.put(`/orders/admin/${id}/status`, { status });
    setOrder((prev: any) => ({ ...prev, status }));
  };

  if (loading) return <div className="text-center py-10">加载中...</div>;
  if (!order) return <div className="text-gray-500">订单不存在</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">订单 #{order.id}</h1>
      <div className="flex gap-4 items-center mb-6">
        <Badge>{statusLabels[order.status]}</Badge>
        <span className="text-sm text-gray-500">{new Date(order.created_at).toLocaleString()}</span>
        <span className="text-xl font-bold text-red-600">&yen;{(order.total_amount / 100).toFixed(2)}</span>
      </div>

      <h2 className="font-bold mb-3">状态操作</h2>
      <div className="flex gap-2 mb-8">
        {order.status === 'pending' && (
          <Button variant="outline" onClick={() => handleStatus('confirmed')}>确认订单</Button>
        )}
        {order.status === 'confirmed' && (
          <Button variant="outline" onClick={() => handleStatus('shipped')}>标记发货</Button>
        )}
        {order.status === 'shipped' && (
          <Button variant="outline" onClick={() => handleStatus('delivered')}>标记完成</Button>
        )}
        {['pending', 'confirmed'].includes(order.status) && (
          <Button variant="outline" className="text-red-500" onClick={() => handleStatus('cancelled')}>取消订单</Button>
        )}
      </div>
    </div>
  );
}
