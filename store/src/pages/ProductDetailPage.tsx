import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchProduct, type Product } from '@/api/products';
import { api } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    fetchProduct(slug)
      .then(setProduct)
      .catch((e) => setError(e.message || '加载失败'))
      .finally(() => setLoading(false));
  }, [slug]);

  const addToCart = async () => {
    if (!user) { navigate('/login'); return; }
    setAdding(true);
    try {
      await api.post('/cart/items', { product_id: product!.id, quantity });
      navigate('/cart');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setAdding(false);
    }
  };

  if (loading) return <Skeleton className="h-96" />;
  if (error) return <div className="text-red-500">{error}</div>;
  if (!product) return <div className="text-gray-500">商品不存在</div>;

  const yuan = (product.price / 100).toFixed(2);

  return (
    <div className="flex gap-8">
      <div className="w-96 aspect-square bg-gray-100 rounded flex items-center justify-center text-6xl">
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} className="w-full h-full object-cover rounded" />
        ) : (
          <span>🔩</span>
        )}
      </div>
      <div className="flex-1">
        <h1 className="text-2xl font-bold">{product.name}</h1>
        <p className="text-sm text-gray-500 mt-2">SKU: {product.sku}</p>
        <p className="text-3xl font-bold text-red-600 mt-4">&yen;{yuan}</p>
        <p className="text-sm text-gray-500 mt-1">库存: {product.stock}</p>
        {product.description && (
          <p className="mt-4 text-gray-700">{product.description}</p>
        )}
        <div className="flex items-center gap-4 mt-8">
          <Input
            type="number"
            min={1}
            max={product.stock}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            className="w-24"
          />
          <Button onClick={addToCart} disabled={adding || product.stock === 0}>
            {adding ? '添加中...' : product.stock === 0 ? '已售罄' : '加入购物车'}
          </Button>
        </div>
      </div>
    </div>
  );
}
