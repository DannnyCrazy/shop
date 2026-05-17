import { useEffect, useState } from 'react';
import { fetchAdminOrders } from '@/api/admin';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function DashboardPage() {
  const [stats, setStats] = useState({ totalOrders: 0, recentOrders: [] as any[] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminOrders()
      .then((res) => setStats({ totalOrders: res.total, recentOrders: res.items.slice(0, 5) }))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-10">加载中...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">仪表盘</h1>
      <div className="grid grid-cols-3 gap-4 mb-8">
        <Card>
          <CardHeader><CardTitle className="text-sm text-gray-500">总订单数</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-bold">{stats.totalOrders}</p></CardContent>
        </Card>
      </div>
      <h2 className="text-lg font-bold mb-4">最近订单</h2>
      {stats.recentOrders.length === 0 ? (
        <p className="text-gray-500">暂无订单</p>
      ) : (
        <div className="flex flex-col gap-2">
          {stats.recentOrders.map((order: any) => (
            <div key={order.id} className="border rounded p-4 flex justify-between">
              <div>
                <span className="font-medium">订单 #{order.id}</span>
                <span className="ml-4 text-sm text-gray-400">{new Date(order.created_at).toLocaleString()}</span>
              </div>
              <span className="font-bold">&yen;{(order.total_amount / 100).toFixed(2)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
