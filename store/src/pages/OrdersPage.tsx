import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchOrders, type Order } from '@/api/orders';
import { Badge } from '@/components/ui/badge';

const statusLabels: Record<string, string> = {
  pending: '待处理',
  confirmed: '已确认',
  shipped: '已发货',
  delivered: '已完成',
  cancelled: '已取消',
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders().then(setOrders).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-20">加载中...</div>;

  if (orders.length === 0) {
    return <div className="text-center py-20 text-gray-500">暂无订单</div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">我的订单</h1>
      <div className="flex flex-col gap-4">
        {orders.map((order) => (
          <Link key={order.id} to={`/orders/${order.id}`} className="block border rounded-lg p-4 hover:shadow transition-shadow">
            <div className="flex justify-between items-center">
              <div>
                <span className="text-sm text-gray-500">订单 #{order.id}</span>
                <span className="ml-4 text-sm text-gray-400">{new Date(order.created_at).toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-4">
                <Badge variant="outline">{statusLabels[order.status] || order.status}</Badge>
                <span className="font-bold text-red-600">&yen;{(order.total_amount / 100).toFixed(2)}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
