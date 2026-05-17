import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchAdminOrders } from '@/api/admin';
import { Badge } from '@/components/ui/badge';

const statusLabels: Record<string, string> = {
  pending: '待处理', confirmed: '已确认', shipped: '已发货',
  delivered: '已完成', cancelled: '已取消',
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    setLoading(true);
    fetchAdminOrders(filterStatus ? { status: filterStatus } : {})
      .then((r) => setOrders(r.items))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filterStatus]);

  if (loading) return <div className="text-center py-10">加载中...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">订单管理</h1>
      <div className="flex gap-2 mb-4">
        {['', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'].map((s) => (
          <Badge
            key={s}
            variant={filterStatus === s ? 'default' : 'outline'}
            className="cursor-pointer"
            onClick={() => setFilterStatus(s)}
          >
            {s ? statusLabels[s] : '全部'}
          </Badge>
        ))}
      </div>
      <table className="w-full">
        <thead>
          <tr className="border-b text-left text-sm text-gray-500">
            <th className="py-3">订单号</th>
            <th className="py-3">金额</th>
            <th className="py-3">状态</th>
            <th className="py-3">时间</th>
            <th className="py-3">操作</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} className="border-b">
              <td className="py-3">#{order.id}</td>
              <td className="py-3">&yen;{(order.total_amount / 100).toFixed(2)}</td>
              <td className="py-3"><Badge variant="outline">{statusLabels[order.status]}</Badge></td>
              <td className="py-3">{new Date(order.created_at).toLocaleDateString()}</td>
              <td className="py-3">
                <Link to={`/orders/${order.id}`} className="text-blue-600 text-sm hover:underline">查看详情</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
