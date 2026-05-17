import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchProducts, type Product } from '@/api/products';
import { fetchCategories, type Category } from '@/api/categories';
import ProductCard from '@/components/features/ProductCard';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const activeCategory = searchParams.get('category_id') ? Number(searchParams.get('category_id')) : null;
  const q = searchParams.get('q') || '';

  useEffect(() => {
    fetchCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchProducts({ q, category_id: activeCategory ?? undefined })
      .then((res) => setProducts(res.items))
      .catch((e) => setError(e.message || '加载失败'))
      .finally(() => setLoading(false));
  }, [q, activeCategory]);

  return (
    <div className="flex gap-8">
      <aside className="w-48 shrink-0">
        <h3 className="font-medium mb-3">分类</h3>
        <div className="flex flex-col gap-2">
          <Badge
            variant={activeCategory === null ? 'default' : 'outline'}
            className="cursor-pointer"
            onClick={() => setSearchParams(q ? { q } : {})}
          >
            全部
          </Badge>
          {categories.map((cat) => (
            <Badge
              key={cat.id}
              variant={activeCategory === cat.id ? 'default' : 'outline'}
              className="cursor-pointer"
              onClick={() => {
                const params: Record<string, string> = { category_id: String(cat.id) };
                if (q) params.q = q;
                setSearchParams(params);
              }}
            >
              {cat.name}
            </Badge>
          ))}
        </div>
      </aside>
      <div className="flex-1">
        {error && <div className="text-red-500 mb-4">{error}</div>}
        {loading ? (
          <div className="grid grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-64" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 text-gray-500">暂无商品</div>
        ) : (
          <div className="grid grid-cols-3 gap-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
