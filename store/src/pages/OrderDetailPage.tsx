import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { fetchOrder, type Order } from '@/api/orders';

const statusLabels: Record<string, string> = {
  pending: '待处理', confirmed: '已确认', shipped: '已发货',
  delivered: '已完成', cancelled: '已取消',
};

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    fetchOrder(Number(id)).then(setOrder).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="text-center py-20">加载中...</div>;
  if (!order) return <div className="text-gray-500">订单不存在</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">订单 #{order.id}</h1>
      <p className="text-sm text-gray-500 mb-6">
        状态: {statusLabels[order.status]} | 下单时间: {new Date(order.created_at).toLocaleString()}
      </p>
      {order.items && (
        <div className="flex flex-col gap-4 mb-6">
          {order.items.map((item) => (
            <div key={item.id} className="flex justify-between border-b pb-2">
              <span>商品 #{item.product_id} x {item.quantity}</span>
              <span>&yen;{(item.unit_price / 100).toFixed(2)}</span>
            </div>
          ))}
        </div>
      )}
      <div className="text-right text-2xl font-bold text-red-600">
        合计: &yen;{(order.total_amount / 100).toFixed(2)}
      </div>
    </div>
  );
}
