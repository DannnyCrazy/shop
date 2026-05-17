import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { fetchCart, updateCartItem, removeCartItem, checkout, type CartItem } from '@/api/cart';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Trash2 } from 'lucide-react';

export default function CartPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    fetchCart().then(setItems).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, [user, navigate]);

  const handleQuantity = async (id: number, qty: number) => {
    if (qty < 1) return;
    await updateCartItem(id, qty);
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, quantity: qty } : i)));
  };

  const handleRemove = async (id: number) => {
    await removeCartItem(id);
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleCheckout = async () => {
    setCheckingOut(true);
    try {
      await checkout();
      navigate('/orders');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCheckingOut(false);
    }
  };

  const total = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  if (loading) return <div className="text-center py-20">加载中...</div>;
  if (error) return <div className="text-red-500">{error}</div>;

  if (items.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 text-lg">购物车是空的</p>
        <Button className="mt-4" onClick={() => navigate('/')}>去逛逛</Button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">购物车</h1>
      <table className="w-full">
        <thead>
          <tr className="border-b text-left text-sm text-gray-500">
            <th className="py-3">商品</th>
            <th className="py-3">单价</th>
            <th className="py-3">数量</th>
            <th className="py-3">小计</th>
            <th className="py-3"></th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="border-b">
              <td className="py-4">{item.product.name}</td>
              <td className="py-4">&yen;{(item.product.price / 100).toFixed(2)}</td>
              <td className="py-4">
                <Input
                  type="number"
                  min={1}
                  value={item.quantity}
                  onChange={(e) => handleQuantity(item.id, Number(e.target.value))}
                  className="w-20"
                />
              </td>
              <td className="py-4">&yen;{(item.product.price * item.quantity / 100).toFixed(2)}</td>
              <td className="py-4">
                <Button variant="ghost" size="icon" onClick={() => handleRemove(item.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex justify-end mt-6 gap-4 items-center">
        <span className="text-lg">
          合计: <span className="text-2xl font-bold text-red-600">&yen;{(total / 100).toFixed(2)}</span>
        </span>
        <Button size="lg" onClick={handleCheckout} disabled={checkingOut}>
          {checkingOut ? '下单中...' : '提交订单'}
        </Button>
      </div>
    </div>
  );
}
